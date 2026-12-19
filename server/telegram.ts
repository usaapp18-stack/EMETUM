import { getDb, type InquiryStatus, type MilestoneStatus, type ProjectStatus } from './db.ts';

export interface TelegramBotSettingsInput {
  enabled: boolean;
  chatId: string;
  botToken?: string;
  clearToken?: boolean;
}

export interface TelegramBotPublicStatus {
  enabled: boolean;
  chatId: string;
  hasBotToken: boolean;
  botTokenMasked: string;
  source: 'admin_panel' | 'env' | 'none';
  configured: boolean;
  lastSentAt: string;
  lastError: string;
  updatedAt: string;
}

interface ResolvedTelegramConfig {
  enabled: boolean;
  chatId: string;
  botToken: string;
  source: 'admin_panel' | 'env' | 'none';
  lastSentAt: string;
  lastError: string;
  updatedAt: string;
}

interface OpenInquirySnapshot {
  id: number;
  code: string;
  subject: string;
  status: InquiryStatus;
  contactName: string;
  contactEmail: string;
}

interface OpenMilestoneSnapshot {
  projectCode: string;
  projectTitle: string;
  milestoneTitle: string;
  milestoneStatus: MilestoneStatus;
  dueDate: string;
}

interface OpenProjectWithoutMilestonesSnapshot {
  code: string;
  title: string;
  status: ProjectStatus;
}

const SETTING_ENABLED = 'telegram_enabled';
const SETTING_CHAT_ID = 'telegram_admin_chat_id';
const SETTING_BOT_TOKEN = 'telegram_bot_token';
const SETTING_LAST_SENT_AT = 'telegram_last_sent_at';
const SETTING_LAST_ERROR = 'telegram_last_error';

const CHAT_ID_REGEX = /^-?\d{4,20}$/;
const BOT_TOKEN_REGEX = /^\d{5,16}:[A-Za-z0-9_-]{20,120}$/;

const INQUIRY_STATUS_RU: Record<InquiryStatus, string> = {
  new: 'Новая',
  in_review: 'В разборе',
  proposal_sent: 'Направлено КП',
  converted: 'В проекте',
  closed: 'Закрыта',
};

const PROJECT_STATUS_RU: Record<ProjectStatus, string> = {
  planning: 'Проектирование',
  in_progress: 'В разработке',
  review: 'На проверке',
  completed: 'Завершён',
  paused: 'На паузе',
};

const MILESTONE_STATUS_RU: Record<MilestoneStatus, string> = {
  pending: 'Ожидает старта',
  in_progress: 'В работе',
  awaiting_client: 'Ждёт клиента',
  approved: 'Согласован',
  changes_requested: 'Нужны доработки',
};

function getSetting(key: string): { value: string; updatedAt: string } | null {
  const db = getDb();
  const row = db
    .prepare('SELECT value, updated_at FROM app_settings WHERE key = ?')
    .get(key) as { value: string; updated_at: string } | undefined;
  return row ? { value: row.value, updatedAt: row.updated_at } : null;
}

function setSetting(key: string, value: string, nowIso: string): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  ).run(key, value, nowIso);
}

export function isValidTelegramChatId(chatId: string): boolean {
  return CHAT_ID_REGEX.test(chatId.trim());
}

export function isValidTelegramBotToken(token: string): boolean {
  return BOT_TOKEN_REGEX.test(token.trim());
}

function maskBotToken(token: string): string {
  if (!token) return '';
  const colonIdx = token.indexOf(':');
  if (colonIdx <= 0) return '••••';
  const prefix = token.slice(0, colonIdx + 1);
  const secret = token.slice(colonIdx + 1);
  if (secret.length <= 8) return `${prefix}••••`;
  return `${prefix}${secret.slice(0, 4)}••••${secret.slice(-4)}`;
}

function resolveTelegramConfig(): ResolvedTelegramConfig {
  const dbEnabled = getSetting(SETTING_ENABLED);
  const dbChat = getSetting(SETTING_CHAT_ID);
  const dbToken = getSetting(SETTING_BOT_TOKEN);
  const lastSent = getSetting(SETTING_LAST_SENT_AT);
  const lastErr = getSetting(SETTING_LAST_ERROR);

  const envToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const envChatId = (process.env.TELEGRAM_ADMIN_CHAT_ID || '').trim();

  const chatId = (dbChat?.value || envChatId || '').trim();
  const botToken = (dbToken?.value || envToken || '').trim();
  const enabled =
    dbEnabled !== null
      ? dbEnabled.value === 'true'
      : Boolean(chatId && botToken);

  const hasDbValues = Boolean(dbChat?.value || dbToken?.value || dbEnabled !== null);
  const source: ResolvedTelegramConfig['source'] = hasDbValues
    ? 'admin_panel'
    : envToken || envChatId
      ? 'env'
      : 'none';

  const timestamps = [dbEnabled?.updatedAt, dbChat?.updatedAt, dbToken?.updatedAt].filter(
    (v): v is string => Boolean(v),
  );
  const updatedAt = timestamps.sort().pop() || '';

  return {
    enabled,
    chatId,
    botToken,
    source,
    lastSentAt: lastSent?.value || '',
    lastError: lastErr?.value || '',
    updatedAt,
  };
}

export function getTelegramPublicStatus(): TelegramBotPublicStatus {
  const cfg = resolveTelegramConfig();
  const hasBotToken = isValidTelegramBotToken(cfg.botToken);
  const validChat = isValidTelegramChatId(cfg.chatId);
  return {
    enabled: cfg.enabled,
    chatId: cfg.chatId,
    hasBotToken,
    botTokenMasked: hasBotToken ? maskBotToken(cfg.botToken) : '',
    source: cfg.source,
    configured: cfg.enabled && hasBotToken && validChat,
    lastSentAt: cfg.lastSentAt,
    lastError: cfg.lastError,
    updatedAt: cfg.updatedAt,
  };
}

export function saveTelegramBotSettings(
  input: TelegramBotSettingsInput,
): { ok: true; status: TelegramBotPublicStatus } | { ok: false; error: string } {
  const existing = resolveTelegramConfig();
  const cleanChatId = input.chatId.trim();

  let nextToken = existing.botToken;
  if (input.clearToken) {
    nextToken = '';
  } else if (typeof input.botToken === 'string' && input.botToken.trim().length > 0) {
    const candidateToken = input.botToken.trim();
    if (!isValidTelegramBotToken(candidateToken)) {
      return {
        ok: false,
        error: 'Некорректный формат токена бота. Пример: 123456789:AAH... (получается у @BotFather).',
      };
    }
    nextToken = candidateToken;
  }

  if (cleanChatId && !isValidTelegramChatId(cleanChatId)) {
    return {
      ok: false,
      error: 'Укажите числовой Telegram ID (например, 123456789 или -1001234567890 для группы).',
    };
  }

  if (input.enabled) {
    if (!cleanChatId) {
      return { ok: false, error: 'Чтобы включить уведомления, укажите ваш Telegram ID.' };
    }
    if (!nextToken || !isValidTelegramBotToken(nextToken)) {
      return { ok: false, error: 'Чтобы включить уведомления, укажите токен Telegram-бота.' };
    }
  }

  const nowIso = new Date().toISOString();
  setSetting(SETTING_ENABLED, input.enabled ? 'true' : 'false', nowIso);
  setSetting(SETTING_CHAT_ID, cleanChatId, nowIso);
  setSetting(SETTING_BOT_TOKEN, nextToken, nowIso);
  setSetting(SETTING_LAST_ERROR, '', nowIso);

  return {
    ok: true,
    status: getTelegramPublicStatus(),
  };
}

function escapeTelegramHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

function collectOpenTasksSnapshot(): {
  openInquiries: OpenInquirySnapshot[];
  openMilestones: OpenMilestoneSnapshot[];
  projectsWithoutMilestones: OpenProjectWithoutMilestonesSnapshot[];
  totalOpenInquiries: number;
  totalOpenMilestones: number;
} {
  const db = getDb();

  const totalInqRow = db
    .prepare(
      "SELECT COUNT(*) AS cnt FROM inquiries WHERE status IN ('new', 'in_review', 'proposal_sent')",
    )
    .get() as { cnt: number };

  const inqRows = db
    .prepare(
      `SELECT id, code, subject, status, contact_name, contact_email
       FROM inquiries
       WHERE status IN ('new', 'in_review', 'proposal_sent')
       ORDER BY
         CASE status WHEN 'new' THEN 0 WHEN 'in_review' THEN 1 ELSE 2 END ASC,
         updated_at DESC,
         id DESC
       LIMIT 6`,
    )
    .all() as unknown as Array<{
    id: number;
    code: string;
    subject: string;
    status: InquiryStatus;
    contact_name: string;
    contact_email: string;
  }>;

  const totalMsRow = db
    .prepare(
      `SELECT COUNT(*) AS cnt
       FROM project_milestones pm
       JOIN projects p ON p.id = pm.project_id
       WHERE p.status IN ('planning', 'in_progress', 'review')
         AND pm.status IN ('pending', 'in_progress', 'awaiting_client', 'changes_requested')`,
    )
    .get() as { cnt: number };

  const msRows = db
    .prepare(
      `SELECT p.code AS project_code,
              p.title AS project_title,
              pm.title AS milestone_title,
              pm.status AS milestone_status,
              pm.due_date AS due_date
       FROM project_milestones pm
       JOIN projects p ON p.id = pm.project_id
       WHERE p.status IN ('planning', 'in_progress', 'review')
         AND pm.status IN ('pending', 'in_progress', 'awaiting_client', 'changes_requested')
       ORDER BY
         CASE pm.status
           WHEN 'changes_requested' THEN 0
           WHEN 'in_progress' THEN 1
           WHEN 'awaiting_client' THEN 2
           ELSE 3
         END ASC,
         pm.sort_order ASC,
         pm.id ASC
       LIMIT 8`,
    )
    .all() as unknown as Array<{
    project_code: string;
    project_title: string;
    milestone_title: string;
    milestone_status: MilestoneStatus;
    due_date: string;
  }>;

  const noMsProjects = db
    .prepare(
      `SELECT p.code, p.title, p.status
       FROM projects p
       WHERE p.status IN ('planning', 'in_progress', 'review')
         AND NOT EXISTS (
           SELECT 1 FROM project_milestones pm WHERE pm.project_id = p.id
         )
       ORDER BY p.updated_at DESC
       LIMIT 5`,
    )
    .all() as unknown as OpenProjectWithoutMilestonesSnapshot[];

  return {
    openInquiries: inqRows.map((r) => ({
      id: Number(r.id),
      code: r.code,
      subject: r.subject,
      status: r.status,
      contactName: r.contact_name,
      contactEmail: r.contact_email,
    })),
    openMilestones: msRows.map((r) => ({
      projectCode: r.project_code,
      projectTitle: r.project_title,
      milestoneTitle: r.milestone_title,
      milestoneStatus: r.milestone_status,
      dueDate: r.due_date,
    })),
    projectsWithoutMilestones: noMsProjects,
    totalOpenInquiries: Number(totalInqRow?.cnt || 0),
    totalOpenMilestones: Number(totalMsRow?.cnt || 0),
  };
}

function buildOpenTasksBlockHtml(): string {
  const snapshot = collectOpenTasksSnapshot();
  const lines: string[] = ['', '<b>Открытые задачи и запросы:</b>'];

  if (snapshot.totalOpenMilestones === 0 && snapshot.projectsWithoutMilestones.length === 0) {
    lines.push('• Открытых этапов по проектам нет');
  } else {
    for (const ms of snapshot.openMilestones) {
      const duePart = ms.dueDate ? ` · срок: ${escapeTelegramHtml(ms.dueDate)}` : '';
      lines.push(
        `• <b>${escapeTelegramHtml(ms.projectCode)}</b> (${escapeTelegramHtml(truncateText(ms.projectTitle, 40))}): ${escapeTelegramHtml(truncateText(ms.milestoneTitle, 70))} — <i>${escapeTelegramHtml(MILESTONE_STATUS_RU[ms.milestoneStatus])}</i>${duePart}`,
      );
    }
    for (const proj of snapshot.projectsWithoutMilestones) {
      lines.push(
        `• <b>${escapeTelegramHtml(proj.code)}</b> (${escapeTelegramHtml(truncateText(proj.title, 50))}): этапы ещё не заданы — <i>${escapeTelegramHtml(PROJECT_STATUS_RU[proj.status])}</i>`,
      );
    }
    if (snapshot.totalOpenMilestones > snapshot.openMilestones.length) {
      lines.push(
        `<i>… и ещё открытых этапов: ${snapshot.totalOpenMilestones - snapshot.openMilestones.length}</i>`,
      );
    }
  }

  if (snapshot.totalOpenInquiries === 0) {
    lines.push('• Открытых заявок нет');
  } else {
    lines.push('');
    lines.push(`<b>Открытые заявки (${snapshot.totalOpenInquiries}):</b>`);
    for (const inq of snapshot.openInquiries) {
      lines.push(
        `• <b>${escapeTelegramHtml(inq.code)}</b> · ${escapeTelegramHtml(inq.contactName)} — «${escapeTelegramHtml(truncateText(inq.subject, 65))}» (<i>${escapeTelegramHtml(INQUIRY_STATUS_RU[inq.status])}</i>)`,
      );
    }
    if (snapshot.totalOpenInquiries > snapshot.openInquiries.length) {
      lines.push(
        `<i>… и ещё открытых заявок: ${snapshot.totalOpenInquiries - snapshot.openInquiries.length}</i>`,
      );
    }
  }

  return lines.join('\n');
}

async function sendTelegramRawHtml(
  htmlMessage: string,
  override?: { botToken: string; chatId: string },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const cfg = resolveTelegramConfig();
  const botToken = override?.botToken ?? cfg.botToken;
  const chatId = override?.chatId ?? cfg.chatId;

  if (!override && !cfg.enabled) {
    return { ok: false, error: 'Уведомления в Telegram выключены.' };
  }
  if (!isValidTelegramBotToken(botToken) || !isValidTelegramChatId(chatId)) {
    return { ok: false, error: 'Не задан корректный Telegram ID или токен бота.' };
  }

  // Telegram Bot API limit is 4096 characters per message
  const safeHtml =
    htmlMessage.length > 3950
      ? `${htmlMessage.slice(0, 3920)}\n\n<i>…сообщение сокращено (полная картина в /admin)</i>`
      : htmlMessage;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  const nowIso = new Date().toISOString();

  try {
    const endpoint = `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: safeHtml,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; description?: string }
      | null;

    if (!response.ok || !data?.ok) {
      const errMsg = data?.description || `HTTP ${response.status} от Telegram API`;
      if (!override) {
        setSetting(SETTING_LAST_ERROR, errMsg.slice(0, 300), nowIso);
      }
      return { ok: false, error: errMsg };
    }

    if (!override) {
      setSetting(SETTING_LAST_SENT_AT, nowIso, nowIso);
      setSetting(SETTING_LAST_ERROR, '', nowIso);
    }
    return { ok: true };
  } catch (err) {
    const errMsg =
      err instanceof Error ? err.message : 'Не удалось подключиться к Telegram API';
    if (!override) {
      setSetting(SETTING_LAST_ERROR, errMsg.slice(0, 300), nowIso);
    }
    return { ok: false, error: errMsg };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function notifyTelegramAdmin(params: {
  title: string;
  senderName?: string;
  senderEmail?: string;
  senderContact?: string;
  requestLabel?: string;
  details?: string;
  linkUrl?: string;
  includeOpenTasks?: boolean;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const cfg = resolveTelegramConfig();
  if (!cfg.enabled || !isValidTelegramBotToken(cfg.botToken) || !isValidTelegramChatId(cfg.chatId)) {
    return { ok: false, error: 'Telegram-уведомления не активированы.' };
  }

  const parts: string[] = [`<b>EMETUM · ${escapeTelegramHtml(params.title)}</b>`];

  if (params.senderName || params.senderEmail || params.senderContact) {
    const contactPieces = [
      params.senderName ? escapeTelegramHtml(params.senderName) : '',
      params.senderEmail ? escapeTelegramHtml(params.senderEmail) : '',
      params.senderContact ? escapeTelegramHtml(params.senderContact) : '',
    ].filter(Boolean);
    parts.push(`<b>Кто написал:</b> ${contactPieces.join(' · ')}`);
  }

  if (params.requestLabel) {
    parts.push(`<b>Запрос / объект:</b> ${escapeTelegramHtml(params.requestLabel)}`);
  }

  if (params.details) {
    parts.push('');
    parts.push(escapeTelegramHtml(truncateText(params.details, 1400)));
  }

  if (params.includeOpenTasks !== false) {
    parts.push(buildOpenTasksBlockHtml());
  }

  if (params.linkUrl) {
    parts.push('');
    parts.push(`Админка: ${escapeTelegramHtml(params.linkUrl)}`);
  }

  return sendTelegramRawHtml(parts.join('\n'));
}

export async function sendTelegramTestOrDigest(params: {
  mode: 'test' | 'digest';
  adminUrl: string;
  overrideChatId?: string;
  overrideBotToken?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const cfg = resolveTelegramConfig();
  const chatId = (params.overrideChatId || cfg.chatId || '').trim();
  const rawToken =
    params.overrideBotToken && params.overrideBotToken.trim().length > 0
      ? params.overrideBotToken.trim()
      : cfg.botToken;

  if (!isValidTelegramChatId(chatId)) {
    return { ok: false, error: 'Укажите корректный числовой Telegram ID.' };
  }
  if (!isValidTelegramBotToken(rawToken)) {
    return { ok: false, error: 'Укажите корректный токен Telegram-бота.' };
  }

  const heading =
    params.mode === 'test'
      ? 'EMETUM · Проверка связи с ботом выполнена'
      : 'EMETUM · Сводка открытых задач и заявок';

  const message = [
    `<b>${heading}</b>`,
    params.mode === 'test'
      ? 'Бот успешно подключён. Сюда будут приходить сообщения о заявках, ответах клиентов, изменениях в проектах и список открытых задач.'
      : 'Актуальное состояние проектов, этапов и входящих запросов:',
    buildOpenTasksBlockHtml(),
    '',
    `Админка: ${escapeTelegramHtml(params.adminUrl)}`,
  ].join('\n');

  const result = await sendTelegramRawHtml(message, {
    botToken: rawToken,
    chatId,
  });

  if (result.ok) {
    const nowIso = new Date().toISOString();
    setSetting(SETTING_LAST_SENT_AT, nowIso, nowIso);
    setSetting(SETTING_LAST_ERROR, '', nowIso);
  }
  return result;
}
