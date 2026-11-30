import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface InquiryRecord {
  id: string;
  type: 'product' | 'custom' | 'general';
  subject: string;
  productId?: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
}

const inquiries: InquiryRecord[] = [];

const MAX_INQUIRIES_IN_MEMORY = 500;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const inquiryRateBuckets = new Map<string, number[]>();

function stripControlChars(value: string): string {
  return value.replace(/[\r\n\0\u0000-\u001F\u007F]/g, ' ').trim();
}

function isSameOriginRequest(req: express.Request): boolean {
  const originHeader = req.get('origin');
  if (!originHeader) return true;
  try {
    const originHost = new URL(originHeader).host;
    const expectedHost = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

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

async function startServer() {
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
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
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
    res.json({ status: 'ok' });
  });

  app.post('/api/inquiries', (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Запрос отклонён политикой безопасности.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};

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
    const contact = typeof body.contact === 'string' ? stripControlChars(body.contact) : '';
    const message = typeof body.message === 'string' ? body.message.replace(/\0/g, '').trim() : '';
    const subjectRaw = typeof body.subject === 'string' ? stripControlChars(body.subject) : '';
    const subject = subjectRaw ? subjectRaw.slice(0, 200) : 'Обращение на сайт EMETUM';
    const rawProductId = typeof body.productId === 'string' ? body.productId.trim() : '';
    const productId = /^[a-z0-9-]{1,64}$/.test(rawProductId) ? rawProductId : undefined;
    const type: InquiryRecord['type'] =
      body.type === 'product' || body.type === 'custom' ? body.type : 'general';

    if (body.consent !== true) {
      res.status(400).json({ error: 'Подтвердите согласие на обработку контактных данных.' });
      return;
    }

    if (!name || name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Укажите имя (от 2 до 120 символов).' });
      return;
    }

    if (!contact || contact.length < 4 || contact.length > 160) {
      res.status(400).json({ error: 'Укажите контакт для ответа (от 4 до 160 символов).' });
      return;
    }

    if (!message || message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Опишите вопрос или задачу (от 10 до 3000 символов).' });
      return;
    }

    const inquiry: InquiryRecord = {
      id: `EM-${String(inquiries.length + 101).padStart(4, '0')}`,
      type,
      subject,
      productId,
      name,
      contact,
      message,
      createdAt: new Date().toISOString(),
    };

    inquiries.push(inquiry);
    if (inquiries.length > MAX_INQUIRIES_IN_MEMORY) {
      inquiries.shift();
    }

    res.status(201).json({
      ok: true,
      id: inquiry.id,
      receivedAt: inquiry.createdAt,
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
