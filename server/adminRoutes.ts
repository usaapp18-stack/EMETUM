import type express from 'express';
import {
  getDb,
  type InquiryStatus,
  type InquiryType,
  type MilestoneStatus,
  type ProjectStatus,
  type SafeUser,
} from './db.ts';
import {
  getAuthenticatedUser,
  isSameOriginRequest,
  isSafeHttpUrl,
  stripControlChars,
} from './security.ts';
import {
  getPublicAppUrl,
  isSmtpConfigured,
  sendPortalUpdateEmail,
} from './mailer.ts';
import {
  getTelegramPublicStatus,
  notifyTelegramAdmin,
  saveTelegramBotSettings,
  sendTelegramTestOrDigest,
} from './telegram.ts';

interface DbInquiryRow {
  id: number;
  code: string;
  user_id: number | null;
  type: InquiryType;
  subject: string;
  product_id: string | null;
  status: InquiryStatus;
  contact_name: string;
  contact_email: string;
  secondary_contact: string;
  initial_message: string;
  created_at: string;
  updated_at: string;
}

interface DbProjectRow {
  id: number;
  code: string;
  user_id: number;
  inquiry_id: number | null;
  title: string;
  summary: string;
  status: ProjectStatus;
  staging_url: string;
  docs_url: string;
  created_at: string;
  updated_at: string;
}

interface DbMilestoneRow {
  id: number;
  project_id: number;
  sort_order: number;
  title: string;
  description: string;
  status: MilestoneStatus;
  due_date: string;
  client_feedback: string;
  updated_at: string;
}

interface DbMessageRow {
  id: number;
  entity_type: 'inquiry' | 'project';
  entity_id: number;
  author_id: number | null;
  author_role: 'client' | 'admin' | 'system';
  author_name: string;
  body: string;
  is_internal: number;
  created_at: string;
}

interface DbOutboxRow {
  id: number;
  recipient_email: string;
  template: string;
  subject: string;
  status: 'sent' | 'queued_no_smtp' | 'failed';
  error_message: string;
  created_at: string;
}

const VALID_INQUIRY_STATUSES = new Set<InquiryStatus>([
  'new',
  'in_review',
  'proposal_sent',
  'converted',
  'closed',
]);

const VALID_PROJECT_STATUSES = new Set<ProjectStatus>([
  'planning',
  'in_progress',
  'review',
  'completed',
  'paused',
]);

const VALID_MILESTONE_STATUSES = new Set<MilestoneStatus>([
  'pending',
  'in_progress',
  'awaiting_client',
  'approved',
  'changes_requested',
]);

function getRequestOrigin(req: express.Request): string {
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const host = (req.get('x-forwarded-host') || req.get('host') || 'emetum.ru').split(',')[0].trim();
  return `${proto}://${host}`;
}

function parsePositiveInt(raw: string | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function sanitizeMultilineText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\0/g, '').replace(/\r\n/g, '\n').trim();
}

function requireAdminAuth(
  req: express.Request,
  res: express.Response,
  isMutation = false,
): SafeUser | null {
  if (isMutation && !isSameOriginRequest(req)) {
    res.status(403).json({ error: 'Запрос отклонён политикой безопасности.' });
    return null;
  }

  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Требуется авторизация.' });
    return null;
  }
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'Доступ разрешён только собственнику проекта EMETUM.' });
    return null;
  }
  if (user.mustChangePassword) {
    res.status(403).json({ error: 'Требуется смена временного пароля.' });
    return null;
  }
  return user;
}

function formatMilestone(row: DbMilestoneRow) {
  return {
    id: Number(row.id),
    projectId: Number(row.project_id),
    sortOrder: Number(row.sort_order),
    title: row.title,
    description: row.description,
    status: row.status,
    dueDate: row.due_date,
    clientFeedback: row.client_feedback,
    updatedAt: row.updated_at,
  };
}

function formatMessage(row: DbMessageRow) {
  return {
    id: Number(row.id),
    entityType: row.entity_type,
    entityId: Number(row.entity_id),
    authorRole: row.author_role,
    authorName: row.author_name,
    body: row.body,
    isInternal: Boolean(row.is_internal),
    createdAt: row.created_at,
  };
}

function formatAdminProject(row: DbProjectRow, db: ReturnType<typeof getDb>) {
  const clientRow = db
    .prepare('SELECT id, name, email, secondary_contact FROM users WHERE id = ?')
    .get(row.user_id) as
    | { id: number; name: string; email: string; secondary_contact: string }
    | undefined;

  const milestones = db
    .prepare('SELECT * FROM project_milestones WHERE project_id = ? ORDER BY sort_order ASC, id ASC')
    .all(row.id) as unknown as DbMilestoneRow[];

  const msgStats = db
    .prepare("SELECT COUNT(*) AS totalCount FROM messages WHERE entity_type = 'project' AND entity_id = ?")
    .get(row.id) as { totalCount: number };

  const totalMilestones = milestones.length;
  const approvedMilestones = milestones.filter((m) => m.status === 'approved').length;
  const awaitingClientCount = milestones.filter((m) => m.status === 'awaiting_client').length;
  const changesRequestedCount = milestones.filter((m) => m.status === 'changes_requested').length;

  return {
    id: Number(row.id),
    code: row.code,
    userId: Number(row.user_id),
    inquiryId: row.inquiry_id ? Number(row.inquiry_id) : null,
    title: row.title,
    summary: row.summary,
    status: row.status,
    stagingUrl: isSafeHttpUrl(row.staging_url) ? row.staging_url : '',
    docsUrl: isSafeHttpUrl(row.docs_url) ? row.docs_url : '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    clientName: clientRow?.name || 'Клиент',
    clientEmail: clientRow?.email || '',
    clientSecondaryContact: clientRow?.secondary_contact || '',
    totalMilestones,
    approvedMilestones,
    awaitingClientCount,
    changesRequestedCount,
    progressPercent:
      totalMilestones > 0 ? Math.round((approvedMilestones / totalMilestones) * 100) : 0,
    messageCount: Number(msgStats?.totalCount || 0),
    milestones: milestones.map(formatMilestone),
  };
}

export function registerAdminRoutes(app: express.Express): void {
  app.get('/api/admin/overview', (req, res) => {
    const admin = requireAdminAuth(req, res, false);
    if (!admin) return;

    const db = getDb();

    const inquiryRows = db
      .prepare('SELECT * FROM inquiries ORDER BY updated_at DESC, id DESC')
      .all() as unknown as DbInquiryRow[];

    const inquiries = inquiryRows.map((row) => {
      const msgStats = db
        .prepare(
          "SELECT COUNT(*) AS totalCount FROM messages WHERE entity_type = 'inquiry' AND entity_id = ?",
        )
        .get(row.id) as { totalCount: number };

      const linkedProject = db
        .prepare('SELECT id, code, title, status FROM projects WHERE inquiry_id = ? LIMIT 1')
        .get(row.id) as
        | { id: number; code: string; title: string; status: ProjectStatus }
        | undefined;

      return {
        id: Number(row.id),
        code: row.code,
        userId: row.user_id ? Number(row.user_id) : null,
        type: row.type,
        subject: row.subject,
        productId: row.product_id,
        status: row.status,
        contactName: row.contact_name,
        contactEmail: row.contact_email,
        secondaryContact: row.secondary_contact,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        messageCount: Number(msgStats?.totalCount || 0),
        linkedProject: linkedProject
          ? {
              id: Number(linkedProject.id),
              code: linkedProject.code,
              title: linkedProject.title,
              status: linkedProject.status,
            }
          : null,
      };
    });

    const projectRows = db
      .prepare('SELECT * FROM projects ORDER BY updated_at DESC, id DESC')
      .all() as unknown as DbProjectRow[];
    const projects = projectRows.map((p) => formatAdminProject(p, db));

    const clientRows = db
      .prepare(
        `SELECT u.id, u.email, u.name, u.secondary_contact, u.role, u.must_change_password, u.created_at,
                (SELECT COUNT(*) FROM inquiries i WHERE i.user_id = u.id) AS inquiries_count,
                (SELECT COUNT(*) FROM projects p WHERE p.user_id = u.id) AS projects_count
         FROM users u
         WHERE u.role = 'client'
         ORDER BY u.id DESC`,
      )
      .all() as unknown as Array<{
      id: number;
      email: string;
      name: string;
      secondary_contact: string;
      must_change_password: number;
      created_at: string;
      inquiries_count: number;
      projects_count: number;
    }>;

    const clients = clientRows.map((c) => ({
      id: Number(c.id),
      email: c.email,
      name: c.name,
      secondaryContact: c.secondary_contact,
      mustChangePassword: Boolean(c.must_change_password),
      createdAt: c.created_at,
      inquiriesCount: Number(c.inquiries_count),
      projectsCount: Number(c.projects_count),
    }));

    const outboxRows = db
      .prepare(
        'SELECT id, recipient_email, template, subject, status, error_message, created_at FROM email_outbox ORDER BY id DESC LIMIT 50',
      )
      .all() as unknown as DbOutboxRow[];

    const outbox = outboxRows.map((o) => ({
      id: Number(o.id),
      recipientEmail: o.recipient_email,
      template: o.template,
      subject: o.subject,
      status: o.status,
      errorMessage: o.error_message,
      createdAt: o.created_at,
    }));

    const stats = {
      inquiriesTotal: inquiries.length,
      inquiriesNew: inquiries.filter((i) => i.status === 'new').length,
      inquiriesActive: inquiries.filter(
        (i) => i.status === 'new' || i.status === 'in_review' || i.status === 'proposal_sent',
      ).length,
      projectsTotal: projects.length,
      projectsActive: projects.filter((p) => p.status !== 'completed' && p.status !== 'paused')
        .length,
      milestonesAwaitingClient: projects.reduce((s, p) => s + p.awaitingClientCount, 0),
      milestonesChangesRequested: projects.reduce((s, p) => s + p.changesRequestedCount, 0),
      clientsCount: clients.length,
    };

    res.json({
      stats,
      smtpConfigured: isSmtpConfigured(),
      telegram: getTelegramPublicStatus(),
      inquiries,
      projects,
      clients,
      outbox,
    });
  });

  app.get('/api/admin/telegram', (req, res) => {
    const admin = requireAdminAuth(req, res, false);
    if (!admin) return;
    res.json({
      ok: true,
      telegram: getTelegramPublicStatus(),
    });
  });

  app.put('/api/admin/telegram', (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const enabled = bodyObj.enabled === true;
    const chatId = typeof bodyObj.chatId === 'string' ? stripControlChars(bodyObj.chatId) : '';
    const botToken = typeof bodyObj.botToken === 'string' ? bodyObj.botToken.trim() : undefined;
    const clearToken = bodyObj.clearToken === true;

    const result = saveTelegramBotSettings({
      enabled,
      chatId,
      botToken,
      clearToken,
    });

    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.json({
      ok: true,
      telegram: result.status,
    });
  });

  app.post('/api/admin/telegram/test', async (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const overrideChatId = typeof bodyObj.chatId === 'string' ? stripControlChars(bodyObj.chatId) : undefined;
    const overrideBotToken = typeof bodyObj.botToken === 'string' ? bodyObj.botToken.trim() : undefined;
    const baseUrl = getPublicAppUrl(getRequestOrigin(req));

    const result = await sendTelegramTestOrDigest({
      mode: 'test',
      adminUrl: `${baseUrl}/admin`,
      overrideChatId,
      overrideBotToken,
    });

    if (!result.ok) {
      res.status(400).json({
        error: result.error,
        telegram: getTelegramPublicStatus(),
      });
      return;
    }

    res.json({
      ok: true,
      telegram: getTelegramPublicStatus(),
    });
  });

  app.post('/api/admin/telegram/digest', async (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    const result = await sendTelegramTestOrDigest({
      mode: 'digest',
      adminUrl: `${baseUrl}/admin`,
    });

    if (!result.ok) {
      res.status(400).json({
        error: result.error,
        telegram: getTelegramPublicStatus(),
      });
      return;
    }

    res.json({
      ok: true,
      telegram: getTelegramPublicStatus(),
    });
  });

  app.get('/api/admin/inquiries/:id', (req, res) => {
    const admin = requireAdminAuth(req, res, false);
    if (!admin) return;

    const inquiryId = parsePositiveInt(req.params.id);
    if (!inquiryId) {
      res.status(400).json({ error: 'Некорректный идентификатор заявки.' });
      return;
    }

    const db = getDb();
    const row = db
      .prepare('SELECT * FROM inquiries WHERE id = ?')
      .get(inquiryId) as unknown as DbInquiryRow | undefined;

    if (!row) {
      res.status(404).json({ error: 'Заявка не найдена.' });
      return;
    }

    const messageRows = db
      .prepare(
        `SELECT * FROM messages
         WHERE entity_type = 'inquiry' AND entity_id = ?
         ORDER BY id ASC`,
      )
      .all(inquiryId) as unknown as DbMessageRow[];

    const linkedProject = db
      .prepare('SELECT id, code, title, status FROM projects WHERE inquiry_id = ? LIMIT 1')
      .get(inquiryId) as
      | { id: number; code: string; title: string; status: ProjectStatus }
      | undefined;

    res.json({
      inquiry: {
        id: Number(row.id),
        code: row.code,
        userId: row.user_id ? Number(row.user_id) : null,
        type: row.type,
        subject: row.subject,
        productId: row.product_id,
        status: row.status,
        contactName: row.contact_name,
        contactEmail: row.contact_email,
        secondaryContact: row.secondary_contact,
        initialMessage: row.initial_message,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        linkedProject: linkedProject
          ? {
              id: Number(linkedProject.id),
              code: linkedProject.code,
              title: linkedProject.title,
              status: linkedProject.status,
            }
          : null,
      },
      messages: messageRows.map(formatMessage),
    });
  });

  app.patch('/api/admin/inquiries/:id', (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const inquiryId = parsePositiveInt(req.params.id);
    if (!inquiryId) {
      res.status(400).json({ error: 'Некорректный идентификатор заявки.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const status = typeof body.status === 'string' ? (body.status as InquiryStatus) : null;
    if (!status || !VALID_INQUIRY_STATUSES.has(status)) {
      res.status(400).json({ error: 'Укажите корректный статус заявки.' });
      return;
    }

    const db = getDb();
    const existing = db
      .prepare('SELECT id FROM inquiries WHERE id = ?')
      .get(inquiryId) as { id: number } | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Заявка не найдена.' });
      return;
    }

    const nowIso = new Date().toISOString();
    db.prepare('UPDATE inquiries SET status = ?, updated_at = ? WHERE id = ?').run(
      status,
      nowIso,
      inquiryId,
    );

    res.json({ ok: true, status, updatedAt: nowIso });
  });

  app.post('/api/admin/inquiries/:id/messages', async (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const inquiryId = parsePositiveInt(req.params.id);
    if (!inquiryId) {
      res.status(400).json({ error: 'Некорректный идентификатор заявки.' });
      return;
    }

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const messageBody = sanitizeMultilineText(bodyObj.body);
    const isInternal = bodyObj.isInternal === true;

    if (messageBody.length < 2 || messageBody.length > 3000) {
      res.status(400).json({ error: 'Сообщение должно содержать от 2 до 3000 символов.' });
      return;
    }

    const db = getDb();
    const inquiry = db
      .prepare('SELECT * FROM inquiries WHERE id = ?')
      .get(inquiryId) as unknown as DbInquiryRow | undefined;

    if (!inquiry) {
      res.status(404).json({ error: 'Заявка не найдена.' });
      return;
    }

    const nowIso = new Date().toISOString();
    let insertedId = 0;
    let nextStatus = inquiry.status;

    db.exec('BEGIN IMMEDIATE');
    try {
      const insertMsg = db
        .prepare(
          `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
           VALUES ('inquiry', ?, ?, 'admin', ?, ?, ?, ?)`,
        )
        .run(inquiryId, admin.id, admin.name, messageBody, isInternal ? 1 : 0, nowIso);
      insertedId = Number(insertMsg.lastInsertRowid);

      if (!isInternal && inquiry.status === 'new') {
        nextStatus = 'in_review';
      }

      db.prepare('UPDATE inquiries SET status = ?, updated_at = ? WHERE id = ?').run(
        nextStatus,
        nowIso,
        inquiryId,
      );
      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Не удалось сохранить сообщение.' });
      return;
    }

    const createdRow = db
      .prepare('SELECT * FROM messages WHERE id = ?')
      .get(insertedId) as unknown as DbMessageRow;

    if (!isInternal && inquiry.contact_email) {
      const baseUrl = getPublicAppUrl(getRequestOrigin(req));
      await sendPortalUpdateEmail({
        to: inquiry.contact_email,
        name: inquiry.contact_name,
        heading: `Ответ по заявке ${inquiry.code}`,
        previewText: `Команда EMETUM ответила по обращению «${inquiry.subject}»: ${messageBody.slice(0, 220)}`,
        baseUrl,
      });
    }

    res.status(201).json({
      ok: true,
      message: formatMessage(createdRow),
      inquiryStatus: nextStatus,
    });
  });

  app.post('/api/admin/inquiries/:id/convert-to-project', async (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const inquiryId = parsePositiveInt(req.params.id);
    if (!inquiryId) {
      res.status(400).json({ error: 'Некорректный идентификатор заявки.' });
      return;
    }

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const title = typeof bodyObj.title === 'string' ? stripControlChars(bodyObj.title).slice(0, 200) : '';
    const summary = sanitizeMultilineText(bodyObj.summary).slice(0, 2000);
    const stagingUrl =
      typeof bodyObj.stagingUrl === 'string' ? stripControlChars(bodyObj.stagingUrl).slice(0, 400) : '';
    const docsUrl =
      typeof bodyObj.docsUrl === 'string' ? stripControlChars(bodyObj.docsUrl).slice(0, 400) : '';
    const rawMilestones = Array.isArray(bodyObj.milestones) ? bodyObj.milestones.slice(0, 25) : [];

    if (!title || title.length < 3) {
      res.status(400).json({ error: 'Укажите название проекта (от 3 до 200 символов).' });
      return;
    }
    if (!isSafeHttpUrl(stagingUrl) || !isSafeHttpUrl(docsUrl)) {
      res.status(400).json({ error: 'Ссылки на стенд и документацию должны начинаться с http:// или https://.' });
      return;
    }

    const db = getDb();
    const inquiry = db
      .prepare('SELECT * FROM inquiries WHERE id = ?')
      .get(inquiryId) as unknown as DbInquiryRow | undefined;

    if (!inquiry) {
      res.status(404).json({ error: 'Заявка не найдена.' });
      return;
    }
    if (!inquiry.user_id) {
      res.status(400).json({ error: 'К заявке не привязан аккаунт клиента.' });
      return;
    }

    const alreadyLinked = db
      .prepare('SELECT id FROM projects WHERE inquiry_id = ? LIMIT 1')
      .get(inquiryId) as { id: number } | undefined;
    if (alreadyLinked) {
      res.status(409).json({ error: 'По этой заявке проект уже создан.' });
      return;
    }

    const nowIso = new Date().toISOString();
    let projectId = 0;
    let projectCode = '';

    db.exec('BEGIN IMMEDIATE');
    try {
      const maxRow = db.prepare('SELECT COALESCE(MAX(id), 0) AS maxId FROM projects').get() as {
        maxId: number;
      };
      projectCode = `PRJ-${String(Number(maxRow.maxId) + 101).padStart(4, '0')}`;

      const insertProj = db
        .prepare(
          `INSERT INTO projects (
            code, user_id, inquiry_id, title, summary, status, staging_url, docs_url, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, 'planning', ?, ?, ?, ?)`,
        )
        .run(
          projectCode,
          inquiry.user_id,
          inquiryId,
          title,
          summary,
          stagingUrl,
          docsUrl,
          nowIso,
          nowIso,
        );
      projectId = Number(insertProj.lastInsertRowid);

      let order = 1;
      for (const item of rawMilestones) {
        if (!item || typeof item !== 'object') continue;
        const mObj = item as Record<string, unknown>;
        const mTitle =
          typeof mObj.title === 'string' ? stripControlChars(mObj.title).slice(0, 180) : '';
        if (!mTitle) continue;
        const mDesc = sanitizeMultilineText(mObj.description).slice(0, 1500);
        const mDue =
          typeof mObj.dueDate === 'string' ? stripControlChars(mObj.dueDate).slice(0, 60) : '';
        db.prepare(
          `INSERT INTO project_milestones (
            project_id, sort_order, title, description, status, due_date, client_feedback, updated_at
          ) VALUES (?, ?, ?, ?, 'pending', ?, '', ?)`,
        ).run(projectId, order, mTitle, mDesc, mDue, nowIso);
        order += 1;
      }

      db.prepare("UPDATE inquiries SET status = 'converted', updated_at = ? WHERE id = ?").run(
        nowIso,
        inquiryId,
      );

      db.prepare(
        `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
         VALUES ('inquiry', ?, ?, 'system', 'Система EMETUM', ?, 0, ?)`,
      ).run(inquiryId, admin.id, `Заявка переведена в рабочий проект ${projectCode} («${title}»).`, nowIso);

      db.prepare(
        `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
         VALUES ('project', ?, ?, 'system', 'Система EMETUM', ?, 0, ?)`,
      ).run(projectId, admin.id, `Проект ${projectCode} открыт на основе заявки ${inquiry.code}.`, nowIso);

      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Не удалось создать проект по заявке.' });
      return;
    }

    const projectRow = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow;

    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    await Promise.allSettled([
      inquiry.contact_email
        ? sendPortalUpdateEmail({
            to: inquiry.contact_email,
            name: inquiry.contact_name,
            heading: `Открыт проект ${projectCode}: ${title}`,
            previewText: `По вашей заявке ${inquiry.code} создан рабочий проект «${title}». План этапов и обсуждение уже доступны в личном кабинете.`,
            baseUrl,
          })
        : Promise.resolve(),
      notifyTelegramAdmin({
        title: `Заявка переведена в проект ${projectCode}`,
        senderName: inquiry.contact_name,
        senderEmail: inquiry.contact_email,
        senderContact: inquiry.secondary_contact,
        requestLabel: `${projectCode} · ${title} (из заявки ${inquiry.code})`,
        details: summary || 'Проект создан и открыт для работы.',
        linkUrl: `${baseUrl}/admin`,
      }),
    ]);

    res.status(201).json({
      ok: true,
      project: formatAdminProject(projectRow, db),
    });
  });

  app.post('/api/admin/projects', async (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const userId = parsePositiveInt(String(bodyObj.userId || ''));
    const title = typeof bodyObj.title === 'string' ? stripControlChars(bodyObj.title).slice(0, 200) : '';
    const summary = sanitizeMultilineText(bodyObj.summary).slice(0, 2000);
    const stagingUrl =
      typeof bodyObj.stagingUrl === 'string' ? stripControlChars(bodyObj.stagingUrl).slice(0, 400) : '';
    const docsUrl =
      typeof bodyObj.docsUrl === 'string' ? stripControlChars(bodyObj.docsUrl).slice(0, 400) : '';

    if (!userId) {
      res.status(400).json({ error: 'Выберите клиента для проекта.' });
      return;
    }
    if (!title || title.length < 3) {
      res.status(400).json({ error: 'Укажите название проекта (от 3 до 200 символов).' });
      return;
    }
    if (!isSafeHttpUrl(stagingUrl) || !isSafeHttpUrl(docsUrl)) {
      res.status(400).json({ error: 'Ссылки должны начинаться с http:// или https://.' });
      return;
    }

    const db = getDb();
    const clientRow = db
      .prepare('SELECT id, name, email FROM users WHERE id = ?')
      .get(userId) as { id: number; name: string; email: string } | undefined;
    if (!clientRow) {
      res.status(404).json({ error: 'Клиент не найден.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const maxRow = db.prepare('SELECT COALESCE(MAX(id), 0) AS maxId FROM projects').get() as {
      maxId: number;
    };
    const projectCode = `PRJ-${String(Number(maxRow.maxId) + 101).padStart(4, '0')}`;

    const insertProj = db
      .prepare(
        `INSERT INTO projects (
          code, user_id, inquiry_id, title, summary, status, staging_url, docs_url, created_at, updated_at
        ) VALUES (?, ?, NULL, ?, ?, 'planning', ?, ?, ?, ?)`,
      )
      .run(projectCode, userId, title, summary, stagingUrl, docsUrl, nowIso, nowIso);
    const projectId = Number(insertProj.lastInsertRowid);

    db.prepare(
      `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
       VALUES ('project', ?, ?, 'system', 'Система EMETUM', ?, 0, ?)`,
    ).run(projectId, admin.id, `Проект ${projectCode} создан в кабинете EMETUM.`, nowIso);

    const projectRow = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow;

    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    await Promise.allSettled([
      sendPortalUpdateEmail({
        to: clientRow.email,
        name: clientRow.name,
        heading: `Открыт проект ${projectCode}: ${title}`,
        previewText: `В вашем личном кабинете открыт проект «${title}».`,
        baseUrl,
      }),
      notifyTelegramAdmin({
        title: `Создан новый проект ${projectCode}`,
        senderName: clientRow.name,
        senderEmail: clientRow.email,
        requestLabel: `${projectCode} · ${title}`,
        details: summary || 'Создан новый проект в админке.',
        linkUrl: `${baseUrl}/admin`,
      }),
    ]);

    res.status(201).json({
      ok: true,
      project: formatAdminProject(projectRow, db),
    });
  });

  app.get('/api/admin/projects/:id', (req, res) => {
    const admin = requireAdminAuth(req, res, false);
    if (!admin) return;

    const projectId = parsePositiveInt(req.params.id);
    if (!projectId) {
      res.status(400).json({ error: 'Некорректный идентификатор проекта.' });
      return;
    }

    const db = getDb();
    const projectRow = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow | undefined;

    if (!projectRow) {
      res.status(404).json({ error: 'Проект не найден.' });
      return;
    }

    const messageRows = db
      .prepare(
        `SELECT * FROM messages
         WHERE entity_type = 'project' AND entity_id = ?
         ORDER BY id ASC`,
      )
      .all(projectId) as unknown as DbMessageRow[];

    res.json({
      project: formatAdminProject(projectRow, db),
      messages: messageRows.map(formatMessage),
    });
  });

  app.patch('/api/admin/projects/:id', (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const projectId = parsePositiveInt(req.params.id);
    if (!projectId) {
      res.status(400).json({ error: 'Некорректный идентификатор проекта.' });
      return;
    }

    const db = getDb();
    const existing = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Проект не найден.' });
      return;
    }

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const title =
      typeof bodyObj.title === 'string'
        ? stripControlChars(bodyObj.title).slice(0, 200)
        : existing.title;
    const summary =
      typeof bodyObj.summary === 'string'
        ? sanitizeMultilineText(bodyObj.summary).slice(0, 2000)
        : existing.summary;
    const status =
      typeof bodyObj.status === 'string' ? (bodyObj.status as ProjectStatus) : existing.status;
    const stagingUrl =
      typeof bodyObj.stagingUrl === 'string'
        ? stripControlChars(bodyObj.stagingUrl).slice(0, 400)
        : existing.staging_url;
    const docsUrl =
      typeof bodyObj.docsUrl === 'string'
        ? stripControlChars(bodyObj.docsUrl).slice(0, 400)
        : existing.docs_url;

    if (!title || title.length < 3) {
      res.status(400).json({ error: 'Название проекта должно содержать от 3 до 200 символов.' });
      return;
    }
    if (!VALID_PROJECT_STATUSES.has(status)) {
      res.status(400).json({ error: 'Укажите корректный статус проекта.' });
      return;
    }
    if (!isSafeHttpUrl(stagingUrl) || !isSafeHttpUrl(docsUrl)) {
      res.status(400).json({ error: 'Ссылки должны начинаться с http:// или https://.' });
      return;
    }

    const nowIso = new Date().toISOString();
    db.prepare(
      'UPDATE projects SET title = ?, summary = ?, status = ?, staging_url = ?, docs_url = ?, updated_at = ? WHERE id = ?',
    ).run(title, summary, status, stagingUrl, docsUrl, nowIso, projectId);

    const updated = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow;

    const formatted = formatAdminProject(updated, db);
    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    void notifyTelegramAdmin({
      title: `Обновлён проект ${formatted.code}`,
      senderName: formatted.clientName,
      senderEmail: formatted.clientEmail,
      requestLabel: `${formatted.code} · ${formatted.title} (статус: ${formatted.status})`,
      details: summary || 'Параметры проекта обновлены.',
      linkUrl: `${baseUrl}/admin`,
    }).catch(() => {});

    res.json({
      ok: true,
      project: formatted,
    });
  });

  app.post('/api/admin/projects/:id/messages', async (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const projectId = parsePositiveInt(req.params.id);
    if (!projectId) {
      res.status(400).json({ error: 'Некорректный идентификатор проекта.' });
      return;
    }

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const messageBody = sanitizeMultilineText(bodyObj.body);
    const isInternal = bodyObj.isInternal === true;

    if (messageBody.length < 2 || messageBody.length > 3000) {
      res.status(400).json({ error: 'Сообщение должно содержать от 2 до 3000 символов.' });
      return;
    }

    const db = getDb();
    const project = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow | undefined;
    if (!project) {
      res.status(404).json({ error: 'Проект не найден.' });
      return;
    }

    const nowIso = new Date().toISOString();
    let insertedId = 0;

    db.exec('BEGIN IMMEDIATE');
    try {
      const insertMsg = db
        .prepare(
          `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
           VALUES ('project', ?, ?, 'admin', ?, ?, ?, ?)`,
        )
        .run(projectId, admin.id, admin.name, messageBody, isInternal ? 1 : 0, nowIso);
      insertedId = Number(insertMsg.lastInsertRowid);

      db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(nowIso, projectId);
      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Не удалось сохранить сообщение.' });
      return;
    }

    const createdRow = db
      .prepare('SELECT * FROM messages WHERE id = ?')
      .get(insertedId) as unknown as DbMessageRow;

    if (!isInternal) {
      const client = db
        .prepare('SELECT name, email FROM users WHERE id = ?')
        .get(project.user_id) as { name: string; email: string } | undefined;
      if (client?.email) {
        const baseUrl = getPublicAppUrl(getRequestOrigin(req));
        await sendPortalUpdateEmail({
          to: client.email,
          name: client.name,
          heading: `Новое сообщение в проекте ${project.code}`,
          previewText: `Команда EMETUM написала в проекте «${project.title}»: ${messageBody.slice(0, 220)}`,
          baseUrl,
        });
      }
    }

    res.status(201).json({
      ok: true,
      message: formatMessage(createdRow),
    });
  });

  app.post('/api/admin/projects/:id/milestones', async (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const projectId = parsePositiveInt(req.params.id);
    if (!projectId) {
      res.status(400).json({ error: 'Некорректный идентификатор проекта.' });
      return;
    }

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const title = typeof bodyObj.title === 'string' ? stripControlChars(bodyObj.title).slice(0, 180) : '';
    const description = sanitizeMultilineText(bodyObj.description).slice(0, 1500);
    const dueDate =
      typeof bodyObj.dueDate === 'string' ? stripControlChars(bodyObj.dueDate).slice(0, 60) : '';
    const status =
      typeof bodyObj.status === 'string' && VALID_MILESTONE_STATUSES.has(bodyObj.status as MilestoneStatus)
        ? (bodyObj.status as MilestoneStatus)
        : 'pending';

    if (!title || title.length < 2) {
      res.status(400).json({ error: 'Укажите название этапа (от 2 символов).' });
      return;
    }

    const db = getDb();
    const project = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow | undefined;
    if (!project) {
      res.status(404).json({ error: 'Проект не найден.' });
      return;
    }

    const maxOrder = db
      .prepare('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM project_milestones WHERE project_id = ?')
      .get(projectId) as { maxOrder: number };

    const nowIso = new Date().toISOString();
    db.prepare(
      `INSERT INTO project_milestones (
        project_id, sort_order, title, description, status, due_date, client_feedback, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, '', ?)`,
    ).run(projectId, Number(maxOrder.maxOrder) + 1, title, description, status, dueDate, nowIso);

    if (status === 'awaiting_client') {
      db.prepare(
        `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
         VALUES ('project', ?, ?, 'system', 'Система EMETUM', ?, 0, ?)`,
      ).run(projectId, admin.id, `Этап «${title}» передан клиенту на согласование.`, nowIso);

      const client = db
        .prepare('SELECT name, email FROM users WHERE id = ?')
        .get(project.user_id) as { name: string; email: string } | undefined;
      if (client?.email) {
        const baseUrl = getPublicAppUrl(getRequestOrigin(req));
        await sendPortalUpdateEmail({
          to: client.email,
          name: client.name,
          heading: `Этап «${title}» ждёт согласования (${project.code})`,
          previewText: `В проекте «${project.title}» готов новый этап для вашей проверки и согласования.`,
          baseUrl,
        });
      }
    }

    db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(nowIso, projectId);
    const updatedProject = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow;

    const formatted = formatAdminProject(updatedProject, db);
    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    void notifyTelegramAdmin({
      title: `Новый этап в проекте ${formatted.code}`,
      senderName: formatted.clientName,
      senderEmail: formatted.clientEmail,
      requestLabel: `${formatted.code} · ${formatted.title} / Этап: ${title}`,
      details: description || `Статус этапа: ${status}${dueDate ? ` · срок: ${dueDate}` : ''}`,
      linkUrl: `${baseUrl}/admin`,
    }).catch(() => {});

    res.status(201).json({
      ok: true,
      project: formatted,
    });
  });

  app.patch('/api/admin/projects/:projectId/milestones/:milestoneId', async (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const projectId = parsePositiveInt(req.params.projectId);
    const milestoneId = parsePositiveInt(req.params.milestoneId);
    if (!projectId || !milestoneId) {
      res.status(400).json({ error: 'Некорректные параметры этапа.' });
      return;
    }

    const db = getDb();
    const project = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow | undefined;
    if (!project) {
      res.status(404).json({ error: 'Проект не найден.' });
      return;
    }

    const milestone = db
      .prepare('SELECT * FROM project_milestones WHERE id = ? AND project_id = ?')
      .get(milestoneId, projectId) as unknown as DbMilestoneRow | undefined;
    if (!milestone) {
      res.status(404).json({ error: 'Этап проекта не найден.' });
      return;
    }

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const title =
      typeof bodyObj.title === 'string'
        ? stripControlChars(bodyObj.title).slice(0, 180)
        : milestone.title;
    const description =
      typeof bodyObj.description === 'string'
        ? sanitizeMultilineText(bodyObj.description).slice(0, 1500)
        : milestone.description;
    const dueDate =
      typeof bodyObj.dueDate === 'string'
        ? stripControlChars(bodyObj.dueDate).slice(0, 60)
        : milestone.due_date;
    const status =
      typeof bodyObj.status === 'string' ? (bodyObj.status as MilestoneStatus) : milestone.status;

    if (!title || title.length < 2) {
      res.status(400).json({ error: 'Название этапа должно содержать от 2 символов.' });
      return;
    }
    if (!VALID_MILESTONE_STATUSES.has(status)) {
      res.status(400).json({ error: 'Укажите корректный статус этапа.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const transitionedToAwaiting =
      milestone.status !== 'awaiting_client' && status === 'awaiting_client';

    db.prepare(
      'UPDATE project_milestones SET title = ?, description = ?, due_date = ?, status = ?, updated_at = ? WHERE id = ?',
    ).run(title, description, dueDate, status, nowIso, milestoneId);

    if (transitionedToAwaiting) {
      db.prepare(
        `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
         VALUES ('project', ?, ?, 'system', 'Система EMETUM', ?, 0, ?)`,
      ).run(projectId, admin.id, `Этап «${title}» передан клиенту на согласование.`, nowIso);

      const client = db
        .prepare('SELECT name, email FROM users WHERE id = ?')
        .get(project.user_id) as { name: string; email: string } | undefined;
      if (client?.email) {
        const baseUrl = getPublicAppUrl(getRequestOrigin(req));
        await sendPortalUpdateEmail({
          to: client.email,
          name: client.name,
          heading: `Этап «${title}» ждёт согласования (${project.code})`,
          previewText: `В проекте «${project.title}» этап «${title}» готов к проверке и согласованию в личном кабинете.`,
          baseUrl,
        });
      }
    }

    db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(nowIso, projectId);
    const updatedProject = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow;

    const formatted = formatAdminProject(updatedProject, db);
    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    void notifyTelegramAdmin({
      title: `Обновлён этап в проекте ${formatted.code}`,
      senderName: formatted.clientName,
      senderEmail: formatted.clientEmail,
      requestLabel: `${formatted.code} · ${formatted.title} / Этап: ${title} (${status})`,
      details: description || 'Статус или параметры этапа обновлены.',
      linkUrl: `${baseUrl}/admin`,
    }).catch(() => {});

    res.json({
      ok: true,
      project: formatted,
    });
  });

  app.delete('/api/admin/projects/:projectId/milestones/:milestoneId', (req, res) => {
    const admin = requireAdminAuth(req, res, true);
    if (!admin) return;

    const projectId = parsePositiveInt(req.params.projectId);
    const milestoneId = parsePositiveInt(req.params.milestoneId);
    if (!projectId || !milestoneId) {
      res.status(400).json({ error: 'Некорректные параметры этапа.' });
      return;
    }

    const db = getDb();
    const deleted = db
      .prepare('DELETE FROM project_milestones WHERE id = ? AND project_id = ?')
      .run(milestoneId, projectId);
    if (Number(deleted.changes) === 0) {
      res.status(404).json({ error: 'Этап проекта не найден.' });
      return;
    }

    const nowIso = new Date().toISOString();
    db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(nowIso, projectId);
    const updatedProject = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow;

    res.json({
      ok: true,
      project: formatAdminProject(updatedProject, db),
    });
  });
}
