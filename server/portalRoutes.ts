import type express from 'express';
import {
  getDb,
  toSafeUser,
  type DbUserRow,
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
  sendOwnerActivityEmail,
  sendOwnerNotificationEmail,
} from './mailer.ts';
import { notifyTelegramAdmin } from './telegram.ts';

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

const PORTAL_INQUIRY_WINDOW_MS = 15 * 60 * 1000;
const PORTAL_INQUIRY_MAX = 8;
const PORTAL_MSG_WINDOW_MS = 5 * 60 * 1000;
const PORTAL_MSG_MAX = 30;

const portalInquiryBuckets = new Map<number, number[]>();
const portalMessageBuckets = new Map<number, number[]>();

function hitUserRateLimit(
  buckets: Map<number, number[]>,
  userId: number,
  windowMs: number,
  maxHits: number,
): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const fresh = (buckets.get(userId) || []).filter((ts) => ts > cutoff);
  if (fresh.length >= maxHits) {
    buckets.set(userId, fresh);
    return true;
  }
  fresh.push(now);
  buckets.set(userId, fresh);
  return false;
}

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

function sanitizeMultilineMessage(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\0/g, '').replace(/\r\n/g, '\n').trim();
}

function requirePortalAuth(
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
  if (user.mustChangePassword) {
    res.status(403).json({
      error: 'Сначала установите постоянный пароль на странице входа.',
      mustChangePassword: true,
    });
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
    createdAt: row.created_at,
  };
}

function formatProjectSummary(row: DbProjectRow, db: ReturnType<typeof getDb>) {
  const milestones = db
    .prepare(
      'SELECT * FROM project_milestones WHERE project_id = ? ORDER BY sort_order ASC, id ASC',
    )
    .all(row.id) as unknown as DbMilestoneRow[];

  const msgStats = db
    .prepare(
      `SELECT COUNT(*) AS totalCount
       FROM messages
       WHERE entity_type = 'project' AND entity_id = ? AND is_internal = 0`,
    )
    .get(row.id) as { totalCount: number };

  const lastMsg = db
    .prepare(
      `SELECT author_role, author_name, body, created_at
       FROM messages
       WHERE entity_type = 'project' AND entity_id = ? AND is_internal = 0
       ORDER BY id DESC LIMIT 1`,
    )
    .get(row.id) as
    | { author_role: string; author_name: string; body: string; created_at: string }
    | undefined;

  const totalMilestones = milestones.length;
  const approvedMilestones = milestones.filter((m) => m.status === 'approved').length;
  const awaitingClientCount = milestones.filter((m) => m.status === 'awaiting_client').length;

  return {
    id: Number(row.id),
    code: row.code,
    inquiryId: row.inquiry_id ? Number(row.inquiry_id) : null,
    title: row.title,
    summary: row.summary,
    status: row.status,
    stagingUrl: isSafeHttpUrl(row.staging_url) ? row.staging_url : '',
    docsUrl: isSafeHttpUrl(row.docs_url) ? row.docs_url : '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    totalMilestones,
    approvedMilestones,
    awaitingClientCount,
    progressPercent:
      totalMilestones > 0 ? Math.round((approvedMilestones / totalMilestones) * 100) : 0,
    messageCount: Number(msgStats?.totalCount || 0),
    lastMessage: lastMsg
      ? {
          authorRole: lastMsg.author_role,
          authorName: lastMsg.author_name,
          body: lastMsg.body,
          createdAt: lastMsg.created_at,
        }
      : null,
    milestones: milestones.map(formatMilestone),
  };
}

export function registerPortalRoutes(app: express.Express): void {
  app.get('/api/portal/overview', (req, res) => {
    const user = requirePortalAuth(req, res, false);
    if (!user) return;

    const db = getDb();
    const inquiryRows = db
      .prepare('SELECT * FROM inquiries WHERE user_id = ? ORDER BY updated_at DESC, id DESC')
      .all(user.id) as unknown as DbInquiryRow[];

    const inquiries = inquiryRows.map((row) => {
      const msgCount = db
        .prepare(
          `SELECT COUNT(*) AS totalCount
           FROM messages
           WHERE entity_type = 'inquiry' AND entity_id = ? AND is_internal = 0`,
        )
        .get(row.id) as { totalCount: number };

      const lastMsg = db
        .prepare(
          `SELECT author_role, author_name, body, created_at
           FROM messages
           WHERE entity_type = 'inquiry' AND entity_id = ? AND is_internal = 0
           ORDER BY id DESC LIMIT 1`,
        )
        .get(row.id) as
        | { author_role: string; author_name: string; body: string; created_at: string }
        | undefined;

      const linkedProject = db
        .prepare('SELECT id, code, title, status FROM projects WHERE inquiry_id = ? AND user_id = ? LIMIT 1')
        .get(row.id, user.id) as
        | { id: number; code: string; title: string; status: ProjectStatus }
        | undefined;

      return {
        id: Number(row.id),
        code: row.code,
        type: row.type,
        subject: row.subject,
        productId: row.product_id,
        status: row.status,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        messageCount: Number(msgCount?.totalCount || 0),
        lastMessage: lastMsg
          ? {
              authorRole: lastMsg.author_role,
              authorName: lastMsg.author_name,
              body: lastMsg.body,
              createdAt: lastMsg.created_at,
            }
          : null,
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
      .prepare('SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC, id DESC')
      .all(user.id) as unknown as DbProjectRow[];

    const projects = projectRows.map((p) => formatProjectSummary(p, db));

    const awaitingApprovalTotal = projects.reduce(
      (sum, project) => sum + project.awaitingClientCount,
      0,
    );
    const activeProjectsCount = projects.filter(
      (p) => p.status !== 'completed' && p.status !== 'paused',
    ).length;

    res.json({
      inquiries,
      projects,
      stats: {
        inquiriesCount: inquiries.length,
        activeProjectsCount,
        awaitingApprovalTotal,
      },
    });
  });

  app.get('/api/portal/inquiries/:id', (req, res) => {
    const user = requirePortalAuth(req, res, false);
    if (!user) return;

    const inquiryId = parsePositiveInt(req.params.id);
    if (!inquiryId) {
      res.status(400).json({ error: 'Некорректный идентификатор заявки.' });
      return;
    }

    const db = getDb();
    const row = db
      .prepare('SELECT * FROM inquiries WHERE id = ? AND user_id = ?')
      .get(inquiryId, user.id) as unknown as DbInquiryRow | undefined;

    if (!row) {
      res.status(404).json({ error: 'Заявка не найдена.' });
      return;
    }

    const messageRows = db
      .prepare(
        `SELECT * FROM messages
         WHERE entity_type = 'inquiry' AND entity_id = ? AND is_internal = 0
         ORDER BY id ASC`,
      )
      .all(inquiryId) as unknown as DbMessageRow[];

    const linkedProject = db
      .prepare('SELECT id, code, title, status FROM projects WHERE inquiry_id = ? AND user_id = ? LIMIT 1')
      .get(inquiryId, user.id) as
      | { id: number; code: string; title: string; status: ProjectStatus }
      | undefined;

    res.json({
      inquiry: {
        id: Number(row.id),
        code: row.code,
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

  app.post('/api/portal/inquiries', async (req, res) => {
    const user = requirePortalAuth(req, res, true);
    if (!user) return;

    if (hitUserRateLimit(portalInquiryBuckets, user.id, PORTAL_INQUIRY_WINDOW_MS, PORTAL_INQUIRY_MAX)) {
      res.status(429).json({
        error: 'Слишком много новых заявок за короткое время. Подождите несколько минут.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const type: InquiryType =
      body.type === 'product' || body.type === 'custom' ? body.type : 'general';
    const subjectRaw = typeof body.subject === 'string' ? stripControlChars(body.subject) : '';
    const subject = subjectRaw.slice(0, 200);
    const rawProductId = typeof body.productId === 'string' ? body.productId.trim() : '';
    const productId = /^[a-z0-9-]{1,64}$/.test(rawProductId) ? rawProductId : null;
    const message = sanitizeMultilineMessage(body.message);

    if (!subject || subject.length < 3) {
      res.status(400).json({ error: 'Укажите тему обращения (от 3 до 200 символов).' });
      return;
    }
    if (!message || message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Опишите задачу или вопрос (от 10 до 3000 символов).' });
      return;
    }

    const db = getDb();
    const nowIso = new Date().toISOString();
    let inquiryId = 0;
    let inquiryCode = '';

    db.exec('BEGIN IMMEDIATE');
    try {
      const maxRow = db.prepare('SELECT COALESCE(MAX(id), 0) AS maxId FROM inquiries').get() as {
        maxId: number;
      };
      inquiryCode = `EM-${String(Number(maxRow.maxId) + 101).padStart(4, '0')}`;

      const inserted = db
        .prepare(
          `INSERT INTO inquiries (
            code, user_id, type, subject, product_id, status,
            contact_name, contact_email, secondary_contact, initial_message,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, 'new', ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          inquiryCode,
          user.id,
          type,
          subject,
          productId,
          user.name,
          user.email,
          user.secondaryContact,
          message,
          nowIso,
          nowIso,
        );

      inquiryId = Number(inserted.lastInsertRowid);

      db.prepare(
        `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
         VALUES ('inquiry', ?, ?, 'client', ?, ?, 0, ?)`,
      ).run(inquiryId, user.id, user.name, message, nowIso);

      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Не удалось создать заявку.' });
      return;
    }

    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    await Promise.allSettled([
      sendOwnerNotificationEmail({
        inquiryCode,
        clientName: user.name,
        clientEmail: user.email,
        secondaryContact: user.secondaryContact,
        subject,
        message,
        baseUrl,
      }),
      notifyTelegramAdmin({
        title: `Новая заявка из кабинета ${inquiryCode}`,
        senderName: user.name,
        senderEmail: user.email,
        senderContact: user.secondaryContact,
        requestLabel: `${inquiryCode} · ${subject}${productId ? ` (${productId})` : ''}`,
        details: message,
        linkUrl: `${baseUrl}/admin`,
      }),
    ]);

    res.status(201).json({
      ok: true,
      inquiryId,
      code: inquiryCode,
    });
  });

  app.post('/api/portal/inquiries/:id/messages', async (req, res) => {
    const user = requirePortalAuth(req, res, true);
    if (!user) return;

    const inquiryId = parsePositiveInt(req.params.id);
    if (!inquiryId) {
      res.status(400).json({ error: 'Некорректный идентификатор заявки.' });
      return;
    }

    if (hitUserRateLimit(portalMessageBuckets, user.id, PORTAL_MSG_WINDOW_MS, PORTAL_MSG_MAX)) {
      res.status(429).json({ error: 'Слишком много сообщений подряд. Подождите немного.' });
      return;
    }

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const messageBody = sanitizeMultilineMessage(bodyObj.body);
    if (messageBody.length < 2 || messageBody.length > 3000) {
      res.status(400).json({ error: 'Сообщение должно содержать от 2 до 3000 символов.' });
      return;
    }

    const db = getDb();
    const inquiry = db
      .prepare('SELECT * FROM inquiries WHERE id = ? AND user_id = ?')
      .get(inquiryId, user.id) as unknown as DbInquiryRow | undefined;

    if (!inquiry) {
      res.status(404).json({ error: 'Заявка не найдена.' });
      return;
    }

    const nowIso = new Date().toISOString();
    let insertedMessageId = 0;

    db.exec('BEGIN IMMEDIATE');
    try {
      const insertMsg = db
        .prepare(
          `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
           VALUES ('inquiry', ?, ?, 'client', ?, ?, 0, ?)`,
        )
        .run(inquiryId, user.id, user.name, messageBody, nowIso);
      insertedMessageId = Number(insertMsg.lastInsertRowid);

      db.prepare('UPDATE inquiries SET updated_at = ? WHERE id = ?').run(nowIso, inquiryId);
      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Не удалось отправить сообщение.' });
      return;
    }

    const createdRow = db
      .prepare('SELECT * FROM messages WHERE id = ?')
      .get(insertedMessageId) as unknown as DbMessageRow;

    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    await Promise.allSettled([
      sendOwnerActivityEmail({
        heading: `Новое сообщение по заявке ${inquiry.code}`,
        clientName: user.name,
        clientEmail: user.email,
        details: `Тема: ${inquiry.subject}\n\n${messageBody}`,
        baseUrl,
      }),
      notifyTelegramAdmin({
        title: `Новое сообщение по заявке ${inquiry.code}`,
        senderName: user.name,
        senderEmail: user.email,
        senderContact: user.secondaryContact,
        requestLabel: `${inquiry.code} · ${inquiry.subject}`,
        details: messageBody,
        linkUrl: `${baseUrl}/admin`,
      }),
    ]);

    res.status(201).json({
      ok: true,
      message: formatMessage(createdRow),
    });
  });

  app.get('/api/portal/projects/:id', (req, res) => {
    const user = requirePortalAuth(req, res, false);
    if (!user) return;

    const projectId = parsePositiveInt(req.params.id);
    if (!projectId) {
      res.status(400).json({ error: 'Некорректный идентификатор проекта.' });
      return;
    }

    const db = getDb();
    const projectRow = db
      .prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?')
      .get(projectId, user.id) as unknown as DbProjectRow | undefined;

    if (!projectRow) {
      res.status(404).json({ error: 'Проект не найден.' });
      return;
    }

    const messageRows = db
      .prepare(
        `SELECT * FROM messages
         WHERE entity_type = 'project' AND entity_id = ? AND is_internal = 0
         ORDER BY id ASC`,
      )
      .all(projectId) as unknown as DbMessageRow[];

    res.json({
      project: formatProjectSummary(projectRow, db),
      messages: messageRows.map(formatMessage),
    });
  });

  app.post('/api/portal/projects/:id/messages', async (req, res) => {
    const user = requirePortalAuth(req, res, true);
    if (!user) return;

    const projectId = parsePositiveInt(req.params.id);
    if (!projectId) {
      res.status(400).json({ error: 'Некорректный идентификатор проекта.' });
      return;
    }

    if (hitUserRateLimit(portalMessageBuckets, user.id, PORTAL_MSG_WINDOW_MS, PORTAL_MSG_MAX)) {
      res.status(429).json({ error: 'Слишком много сообщений подряд. Подождите немного.' });
      return;
    }

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const messageBody = sanitizeMultilineMessage(bodyObj.body);
    if (messageBody.length < 2 || messageBody.length > 3000) {
      res.status(400).json({ error: 'Сообщение должно содержать от 2 до 3000 символов.' });
      return;
    }

    const db = getDb();
    const projectRow = db
      .prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?')
      .get(projectId, user.id) as unknown as DbProjectRow | undefined;

    if (!projectRow) {
      res.status(404).json({ error: 'Проект не найден.' });
      return;
    }

    const nowIso = new Date().toISOString();
    let insertedMessageId = 0;

    db.exec('BEGIN IMMEDIATE');
    try {
      const insertMsg = db
        .prepare(
          `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
           VALUES ('project', ?, ?, 'client', ?, ?, 0, ?)`,
        )
        .run(projectId, user.id, user.name, messageBody, nowIso);
      insertedMessageId = Number(insertMsg.lastInsertRowid);

      db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(nowIso, projectId);
      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Не удалось отправить сообщение.' });
      return;
    }

    const createdRow = db
      .prepare('SELECT * FROM messages WHERE id = ?')
      .get(insertedMessageId) as unknown as DbMessageRow;

    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    await Promise.allSettled([
      sendOwnerActivityEmail({
        heading: `Новое сообщение в проекте ${projectRow.code}`,
        clientName: user.name,
        clientEmail: user.email,
        details: `Проект: ${projectRow.title}\n\n${messageBody}`,
        baseUrl,
      }),
      notifyTelegramAdmin({
        title: `Сообщение клиента в проекте ${projectRow.code}`,
        senderName: user.name,
        senderEmail: user.email,
        senderContact: user.secondaryContact,
        requestLabel: `${projectRow.code} · ${projectRow.title}`,
        details: messageBody,
        linkUrl: `${baseUrl}/admin`,
      }),
    ]);

    res.status(201).json({
      ok: true,
      message: formatMessage(createdRow),
    });
  });

  app.post('/api/portal/projects/:projectId/milestones/:milestoneId/decision', async (req, res) => {
    const user = requirePortalAuth(req, res, true);
    if (!user) return;

    const projectId = parsePositiveInt(req.params.projectId);
    const milestoneId = parsePositiveInt(req.params.milestoneId);
    if (!projectId || !milestoneId) {
      res.status(400).json({ error: 'Некорректные параметры этапа.' });
      return;
    }

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const decision = bodyObj.decision === 'approve' ? 'approve' : bodyObj.decision === 'request_changes' ? 'request_changes' : null;
    const feedback = sanitizeMultilineMessage(bodyObj.feedback).slice(0, 1500);

    if (!decision) {
      res.status(400).json({ error: 'Укажите решение по этапу: согласовать или запросить доработки.' });
      return;
    }

    if (decision === 'request_changes' && feedback.length < 5) {
      res.status(400).json({
        error: 'Опишите, какие замечания или доработки требуются по этапу (от 5 символов).',
      });
      return;
    }

    const db = getDb();
    const projectRow = db
      .prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?')
      .get(projectId, user.id) as unknown as DbProjectRow | undefined;

    if (!projectRow) {
      res.status(404).json({ error: 'Проект не найден.' });
      return;
    }

    const milestoneRow = db
      .prepare('SELECT * FROM project_milestones WHERE id = ? AND project_id = ?')
      .get(milestoneId, projectId) as unknown as DbMilestoneRow | undefined;

    if (!milestoneRow) {
      res.status(404).json({ error: 'Этап проекта не найден.' });
      return;
    }

    if (milestoneRow.status !== 'awaiting_client') {
      res.status(400).json({
        error: 'Решение можно принять только по этапу, переданному на проверку клиенту.',
      });
      return;
    }

    const nextStatus: MilestoneStatus =
      decision === 'approve' ? 'approved' : 'changes_requested';
    const nowIso = new Date().toISOString();
    const systemBody =
      decision === 'approve'
        ? `Клиент (${user.name}) согласовал этап «${milestoneRow.title}».${feedback ? ` Комментарий: ${feedback}` : ''}`
        : `Клиент (${user.name}) запросил доработки по этапу «${milestoneRow.title}»: ${feedback}`;

    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(
        'UPDATE project_milestones SET status = ?, client_feedback = ?, updated_at = ? WHERE id = ?',
      ).run(nextStatus, feedback, nowIso, milestoneId);

      db.prepare(
        `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
         VALUES ('project', ?, ?, 'system', 'Система EMETUM', ?, 0, ?)`,
      ).run(projectId, user.id, systemBody, nowIso);

      db.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').run(nowIso, projectId);
      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Не удалось сохранить решение по этапу.' });
      return;
    }

    const updatedProjectRow = db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(projectId) as unknown as DbProjectRow;
    const messageRows = db
      .prepare(
        `SELECT * FROM messages
         WHERE entity_type = 'project' AND entity_id = ? AND is_internal = 0
         ORDER BY id ASC`,
      )
      .all(projectId) as unknown as DbMessageRow[];

    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    await Promise.allSettled([
      sendOwnerActivityEmail({
        heading:
          decision === 'approve'
            ? `Этап согласован в проекте ${projectRow.code}`
            : `Запрос доработок по проекту ${projectRow.code}`,
        clientName: user.name,
        clientEmail: user.email,
        details: systemBody,
        baseUrl,
      }),
      notifyTelegramAdmin({
        title:
          decision === 'approve'
            ? `Этап согласован в проекте ${projectRow.code}`
            : `Запрошены доработки в проекте ${projectRow.code}`,
        senderName: user.name,
        senderEmail: user.email,
        senderContact: user.secondaryContact,
        requestLabel: `${projectRow.code} · ${projectRow.title} / Этап: ${milestoneRow.title}`,
        details: feedback || systemBody,
        linkUrl: `${baseUrl}/admin`,
      }),
    ]);

    res.json({
      ok: true,
      project: formatProjectSummary(updatedProjectRow, db),
      messages: messageRows.map(formatMessage),
    });
  });

  app.patch('/api/portal/profile', (req, res) => {
    const user = requirePortalAuth(req, res, true);
    if (!user) return;

    const bodyObj = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const name = typeof bodyObj.name === 'string' ? stripControlChars(bodyObj.name) : '';
    const secondaryContact =
      typeof bodyObj.secondaryContact === 'string'
        ? stripControlChars(bodyObj.secondaryContact).slice(0, 160)
        : '';

    if (!name || name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Укажите имя (от 2 до 120 символов).' });
      return;
    }

    const db = getDb();
    const nowIso = new Date().toISOString();
    db.prepare('UPDATE users SET name = ?, secondary_contact = ?, updated_at = ? WHERE id = ?').run(
      name,
      secondaryContact,
      nowIso,
      user.id,
    );

    const updatedRow = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(user.id) as unknown as DbUserRow;

    res.json({
      ok: true,
      user: toSafeUser(updatedRow),
    });
  });
}
