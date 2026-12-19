import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDb, initDatabase, type DbUserRow, type InquiryType } from './server/db.ts';
import {
  generateTemporaryPassword,
  hashPassword,
  isSameOriginRequest,
  isValidEmail,
  normalizeEmail,
  stripControlChars,
} from './server/security.ts';
import {
  getPublicAppUrl,
  isSmtpConfigured,
  sendExistingAccountInquiryEmail,
  sendNewAccountInquiryEmail,
  sendOwnerNotificationEmail,
} from './server/mailer.ts';
import { registerAuthRoutes } from './server/authRoutes.ts';
import { registerPortalRoutes } from './server/portalRoutes.ts';
import { registerAdminRoutes } from './server/adminRoutes.ts';
import { notifyTelegramAdmin } from './server/telegram.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const inquiryRateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (inquiryRateBuckets.get(ip) || []).filter((ts) => ts > cutoff);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    inquiryRateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  inquiryRateBuckets.set(ip, timestamps);

  if (inquiryRateBuckets.size > 2000) {
    for (const [key, list] of inquiryRateBuckets.entries()) {
      const fresh = list.filter((ts) => ts > cutoff);
      if (fresh.length === 0) inquiryRateBuckets.delete(key);
      else inquiryRateBuckets.set(key, fresh);
    }
  }
  return false;
}

function getRequestOrigin(req: express.Request): string {
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const host = (req.get('x-forwarded-host') || req.get('host') || 'emetum.ru').split(',')[0].trim();
  return `${proto}://${host}`;
}

async function startServer() {
  initDatabase();

  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isProd) {
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
      );
    }
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Некорректный формат данных.' });
      return;
    }
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ error: 'Превышен допустимый размер запроса.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    try {
      const db = getDb();
      db.prepare('SELECT 1 AS ok').get();
      res.json({
        status: 'ok',
        db: 'ready',
        smtpConfigured: isSmtpConfigured(),
      });
    } catch {
      res.status(503).json({ status: 'error', db: 'unavailable' });
    }
  });

  registerAuthRoutes(app);
  registerPortalRoutes(app);
  registerAdminRoutes(app);

  app.post('/api/inquiries', async (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Запрос отклонён политикой безопасности.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};

    // Honeypot anti-bot field: silently accept without storing
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(201).json({
        ok: true,
        id: 'EM-0100',
        receivedAt: new Date().toISOString(),
      });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Слишком много отправок подряд. Пожалуйста, подождите несколько минут или напишите нам в Telegram.',
      });
      return;
    }

    const name = typeof body.name === 'string' ? stripControlChars(body.name) : '';
    const rawEmail =
      typeof body.email === 'string'
        ? normalizeEmail(body.email)
        : typeof body.contact === 'string'
          ? normalizeEmail(body.contact)
          : '';
    const secondaryContact =
      typeof body.secondaryContact === 'string'
        ? stripControlChars(body.secondaryContact).slice(0, 160)
        : '';
    const message = typeof body.message === 'string' ? body.message.replace(/\0/g, '').trim() : '';
    const subjectRaw = typeof body.subject === 'string' ? stripControlChars(body.subject) : '';
    const subject = subjectRaw ? subjectRaw.slice(0, 200) : 'Обращение на сайт EMETUM';
    const rawProductId = typeof body.productId === 'string' ? body.productId.trim() : '';
    const productId = /^[a-z0-9-]{1,64}$/.test(rawProductId) ? rawProductId : null;
    const type: InquiryType =
      body.type === 'product' || body.type === 'custom' ? body.type : 'general';

    if (body.consent !== true) {
      res.status(400).json({ error: 'Подтвердите согласие на обработку контактных данных.' });
      return;
    }

    if (!name || name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Укажите имя (от 2 до 120 символов).' });
      return;
    }

    if (!isValidEmail(rawEmail)) {
      res.status(400).json({
        error: 'Укажите корректный email — на него придут ответ и доступ в личный кабинет.',
      });
      return;
    }

    if (!message || message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Опишите вопрос или задачу (от 10 до 3000 символов).' });
      return;
    }

    const db = getDb();
    const nowIso = new Date().toISOString();
    const existingUser = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(rawEmail) as DbUserRow | undefined;

    let tempPassword: string | null = null;
    let newPasswordHash = '';
    if (!existingUser) {
      tempPassword = generateTemporaryPassword(12);
      newPasswordHash = await hashPassword(tempPassword);
    }

    let inquiryCode = '';
    let userId: number;
    let accountCreated = false;

    db.exec('BEGIN IMMEDIATE');
    try {
      if (existingUser) {
        userId = Number(existingUser.id);
        if (secondaryContact && !existingUser.secondary_contact) {
          db.prepare('UPDATE users SET secondary_contact = ?, updated_at = ? WHERE id = ?').run(
            secondaryContact,
            nowIso,
            userId,
          );
        }
      } else {
        const userInsert = db
          .prepare(
            `INSERT INTO users (email, name, secondary_contact, role, password_hash, must_change_password, created_at, updated_at)
             VALUES (?, ?, ?, 'client', ?, 1, ?, ?)`,
          )
          .run(rawEmail, name, secondaryContact, newPasswordHash, nowIso, nowIso);
        userId = Number(userInsert.lastInsertRowid);
        accountCreated = true;
      }

      const maxRow = db.prepare('SELECT COALESCE(MAX(id), 0) AS maxId FROM inquiries').get() as {
        maxId: number;
      };
      inquiryCode = `EM-${String(Number(maxRow.maxId) + 101).padStart(4, '0')}`;

      const inquiryInsert = db
        .prepare(
          `INSERT INTO inquiries (
            code, user_id, type, subject, product_id, status,
            contact_name, contact_email, secondary_contact, initial_message,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, 'new', ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          inquiryCode,
          userId,
          type,
          subject,
          productId,
          name,
          rawEmail,
          secondaryContact,
          message,
          nowIso,
          nowIso,
        );

      const inquiryId = Number(inquiryInsert.lastInsertRowid);

      db.prepare(
        `INSERT INTO messages (entity_type, entity_id, author_id, author_role, author_name, body, is_internal, created_at)
         VALUES ('inquiry', ?, ?, 'client', ?, ?, 0, ?)`,
      ).run(inquiryId, userId, name, message, nowIso);

      db.exec('COMMIT');
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      console.error('[inquiries] Failed to persist inquiry:', err);
      res.status(500).json({ error: 'Не удалось сохранить заявку. Попробуйте позже.' });
      return;
    }

    const baseUrl = getPublicAppUrl(getRequestOrigin(req));
    const clientMailResult =
      accountCreated && tempPassword
        ? await sendNewAccountInquiryEmail({
            to: rawEmail,
            name,
            inquiryCode,
            subject,
            tempPassword,
            baseUrl,
          })
        : await sendExistingAccountInquiryEmail({
            to: rawEmail,
            name: existingUser?.name || name,
            inquiryCode,
            subject,
            baseUrl,
          });

    await Promise.allSettled([
      sendOwnerNotificationEmail({
        inquiryCode,
        clientName: name,
        clientEmail: rawEmail,
        secondaryContact,
        subject,
        message,
        baseUrl,
      }),
      notifyTelegramAdmin({
        title: `Новая заявка с сайта ${inquiryCode}`,
        senderName: name,
        senderEmail: rawEmail,
        senderContact: secondaryContact,
        requestLabel: `${inquiryCode} · ${subject}${productId ? ` (${productId})` : ''}`,
        details: message,
        linkUrl: `${baseUrl}/admin`,
      }),
    ]);

    res.status(201).json({
      ok: true,
      id: inquiryCode,
      receivedAt: nowIso,
      accountCreated,
      emailDelivery: clientMailResult.status,
    });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const seoDir = path.join(distDir, '_seo');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      const cleanPath = req.path.replace(/^\/+|\/+$/g, '');
      if (cleanPath && !cleanPath.includes('..')) {
        const candidate = path.resolve(seoDir, `${cleanPath}.html`);
        if (candidate.startsWith(seoDir + path.sep) && fs.existsSync(candidate)) {
          res.sendFile(candidate);
          return;
        }
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`EMETUM server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
