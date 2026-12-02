import type express from 'express';
import { getDb, toSafeUser, type DbUserRow } from './db.ts';
import {
  clearSessionCookie,
  createPasswordResetToken,
  createSession,
  extractSessionToken,
  getAuthenticatedUser,
  hasAdminConfiguredOrClaimed,
  hashPassword,
  hashToken,
  isSameOriginRequest,
  isValidEmail,
  normalizeEmail,
  revokeAllUserSessions,
  revokeSessionToken,
  setSessionCookie,
  stripControlChars,
  timingSafeStringMatch,
  verifyPassword,
} from './security.ts';
import {
  getPublicAppUrl,
  isSmtpConfigured,
  sendPasswordResetEmail,
} from './mailer.ts';

const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const FORGOT_WINDOW_MS = 15 * 60 * 1000;
const FORGOT_MAX_ATTEMPTS = 5;

const loginBuckets = new Map<string, number[]>();
const forgotBuckets = new Map<string, number[]>();

function hitRateLimit(
  buckets: Map<string, number[]>,
  key: string,
  windowMs: number,
  maxHits: number,
): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const list = (buckets.get(key) || []).filter((ts) => ts > cutoff);
  if (list.length >= maxHits) {
    buckets.set(key, list);
    return true;
  }
  list.push(now);
  buckets.set(key, list);

  if (buckets.size > 2000) {
    for (const [entryKey, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) buckets.delete(entryKey);
      else buckets.set(entryKey, fresh);
    }
  }
  return false;
}

function getClientIp(req: express.Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function getRequestOrigin(req: express.Request): string {
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const host = (req.get('x-forwarded-host') || req.get('host') || 'emetum.ru').split(',')[0].trim();
  return `${proto}://${host}`;
}

export function registerAuthRoutes(app: express.Express): void {
  app.get('/api/auth/me', (req, res) => {
    const user = getAuthenticatedUser(req);
    const adminSetup = hasAdminConfiguredOrClaimed();
    res.json({
      authenticated: Boolean(user),
      user,
      adminNeedsSetup: adminSetup.needsSetup,
    });
  });

  app.post('/api/auth/login', async (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Запрос отклонён политикой безопасности.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || !password || password.length > 200) {
      res.status(400).json({ error: 'Введите корректный email и пароль.' });
      return;
    }

    const ip = getClientIp(req);
    if (
      hitRateLimit(loginBuckets, `ip:${ip}`, LOGIN_WINDOW_MS, LOGIN_MAX_ATTEMPTS) ||
      hitRateLimit(loginBuckets, `email:${email}`, LOGIN_WINDOW_MS, LOGIN_MAX_ATTEMPTS)
    ) {
      res.status(429).json({
        error: 'Слишком много попыток входа. Повторите через несколько минут.',
      });
      return;
    }

    const db = getDb();
    const nowIso = new Date().toISOString();

    // Optional server-configured owner passcode override (process.env)
    const envAdminPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const envAdminEmail = normalizeEmail(process.env.ADMIN_EMAIL || '');
    const envEmailMatches = !envAdminEmail || envAdminEmail === email;

    if (
      envAdminPasscode &&
      envEmailMatches &&
      timingSafeStringMatch(password, envAdminPasscode)
    ) {
      const existingAdmin = db
        .prepare('SELECT * FROM users WHERE email = ?')
        .get(email) as DbUserRow | undefined;

      let adminRow: DbUserRow;
      if (existingAdmin) {
        if (existingAdmin.role !== 'admin' || existingAdmin.must_change_password !== 0) {
          db.prepare(
            "UPDATE users SET role = 'admin', must_change_password = 0, updated_at = ? WHERE id = ?",
          ).run(nowIso, existingAdmin.id);
        }
        adminRow = db
          .prepare('SELECT * FROM users WHERE id = ?')
          .get(existingAdmin.id) as unknown as DbUserRow;
      } else {
        const placeholderHash = await hashPassword(envAdminPasscode);
        const inserted = db
          .prepare(
            `INSERT INTO users (email, name, secondary_contact, role, password_hash, must_change_password, created_at, updated_at)
             VALUES (?, 'Собственник EMETUM', '', 'admin', ?, 0, ?, ?)`,
          )
          .run(email, placeholderHash, nowIso, nowIso);
        adminRow = db
          .prepare('SELECT * FROM users WHERE id = ?')
          .get(Number(inserted.lastInsertRowid)) as unknown as DbUserRow;
      }

      const session = createSession(Number(adminRow.id));
      setSessionCookie(res, req, session.token, session.expiresAt);
      res.json({
        ok: true,
        user: toSafeUser(adminRow),
        sessionToken: session.token,
      });
      return;
    }

    const userRow = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email) as DbUserRow | undefined;

    if (!userRow) {
      res.status(401).json({ error: 'Неверный email или пароль.' });
      return;
    }

    const passwordValid = await verifyPassword(password, userRow.password_hash);
    if (!passwordValid) {
      res.status(401).json({ error: 'Неверный email или пароль.' });
      return;
    }

    const session = createSession(Number(userRow.id));
    setSessionCookie(res, req, session.token, session.expiresAt);
    res.json({
      ok: true,
      user: toSafeUser(userRow),
      sessionToken: session.token,
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Запрос отклонён политикой безопасности.' });
      return;
    }
    const token = extractSessionToken(req);
    revokeSessionToken(token);
    clearSessionCookie(res, req);
    res.json({ ok: true });
  });

  app.post('/api/auth/change-password', async (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Запрос отклонён политикой безопасности.' });
      return;
    }

    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      res.status(401).json({ error: 'Требуется авторизация.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'Новый пароль должен содержать от 8 до 128 символов.' });
      return;
    }

    const db = getDb();
    const userRow = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(authUser.id) as DbUserRow | undefined;

    if (!userRow) {
      res.status(401).json({ error: 'Пользователь не найден.' });
      return;
    }

    // Voluntary password change always requires checking current password
    if (!authUser.mustChangePassword) {
      if (!currentPassword) {
        res.status(400).json({ error: 'Укажите текущий пароль.' });
        return;
      }
      const matches = await verifyPassword(currentPassword, userRow.password_hash);
      if (!matches) {
        res.status(400).json({ error: 'Текущий пароль указан неверно.' });
        return;
      }
    } else {
      const sameAsTemp = await verifyPassword(newPassword, userRow.password_hash);
      if (sameAsTemp) {
        res.status(400).json({ error: 'Постоянный пароль должен отличаться от временного.' });
        return;
      }
    }

    const nextHash = await hashPassword(newPassword);
    const nowIso = new Date().toISOString();

    db.prepare(
      'UPDATE users SET password_hash = ?, must_change_password = 0, updated_at = ? WHERE id = ?',
    ).run(nextHash, nowIso, authUser.id);

    revokeAllUserSessions(authUser.id);
    const session = createSession(authUser.id);
    setSessionCookie(res, req, session.token, session.expiresAt);

    const updatedRow = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(authUser.id) as unknown as DbUserRow;

    res.json({
      ok: true,
      user: toSafeUser(updatedRow),
      sessionToken: session.token,
    });
  });

  app.post('/api/auth/forgot-password', async (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Запрос отклонён политикой безопасности.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Укажите корректный email.' });
      return;
    }

    const ip = getClientIp(req);
    if (
      hitRateLimit(forgotBuckets, `ip:${ip}`, FORGOT_WINDOW_MS, FORGOT_MAX_ATTEMPTS) ||
      hitRateLimit(forgotBuckets, `email:${email}`, FORGOT_WINDOW_MS, FORGOT_MAX_ATTEMPTS)
    ) {
      res.status(429).json({
        error: 'Слишком много запросов на сброс пароля. Подождите 15 минут.',
      });
      return;
    }

    const db = getDb();
    const userRow = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email) as DbUserRow | undefined;

    if (userRow) {
      const { token, expiresMinutes } = createPasswordResetToken(Number(userRow.id));
      const baseUrl = getPublicAppUrl(getRequestOrigin(req));
      const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(token)}`;
      await sendPasswordResetEmail({
        to: userRow.email,
        name: userRow.name,
        resetUrl,
        expiresMinutes,
      });
    }

    res.json({
      ok: true,
      smtpConfigured: isSmtpConfigured(),
      message: 'Если такой email зарегистрирован, мы отправили инструкцию по восстановлению пароля.',
    });
  });

  app.post('/api/auth/reset-password', async (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Запрос отклонён политикой безопасности.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const token = typeof body.token === 'string' ? body.token.trim() : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!token || token.length < 20 || token.length > 256) {
      res.status(400).json({ error: 'Ссылка для восстановления недействительна.' });
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'Новый пароль должен содержать от 8 до 128 символов.' });
      return;
    }

    const db = getDb();
    const nowIso = new Date().toISOString();
    const resetRow = db
      .prepare(
        `SELECT pr.id AS reset_id, pr.user_id, u.*
         FROM password_resets pr
         JOIN users u ON u.id = pr.user_id
         WHERE pr.token_hash = ? AND pr.used_at IS NULL AND pr.expires_at > ?`,
      )
      .get(hashToken(token), nowIso) as ({ reset_id: number; user_id: number } & DbUserRow) | undefined;

    if (!resetRow) {
      res.status(400).json({
        error: 'Ссылка для восстановления недействительна или уже истекла. Запросите новую.',
      });
      return;
    }

    const nextHash = await hashPassword(newPassword);

    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('UPDATE password_resets SET used_at = ? WHERE id = ?').run(
        nowIso,
        resetRow.reset_id,
      );
      db.prepare(
        'UPDATE users SET password_hash = ?, must_change_password = 0, updated_at = ? WHERE id = ?',
      ).run(nextHash, nowIso, resetRow.user_id);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(resetRow.user_id);
      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Не удалось обновить пароль. Попробуйте позже.' });
      return;
    }

    const updatedUser = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(resetRow.user_id) as unknown as DbUserRow;
    const session = createSession(resetRow.user_id);
    setSessionCookie(res, req, session.token, session.expiresAt);

    res.json({
      ok: true,
      user: toSafeUser(updatedUser),
      sessionToken: session.token,
    });
  });

  app.post('/api/auth/setup-admin', async (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Запрос отклонён политикой безопасности.' });
      return;
    }

    const status = hasAdminConfiguredOrClaimed();
    if (!status.needsSetup) {
      res.status(403).json({ error: 'Кабинет собственника уже настроен.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const name = typeof body.name === 'string' ? stripControlChars(body.name) : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Укажите корректный email собственника.' });
      return;
    }
    if (!name || name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Укажите имя (от 2 до 120 символов).' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Пароль должен содержать от 8 до 128 символов.' });
      return;
    }

    const passwordHash = await hashPassword(password);
    const db = getDb();
    const nowIso = new Date().toISOString();
    let adminId: number;

    db.exec('BEGIN IMMEDIATE');
    try {
      const existingAdmin = db
        .prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
        .get() as { id: number } | undefined;
      if (existingAdmin) {
        db.exec('ROLLBACK');
        res.status(403).json({ error: 'Кабинет собственника уже настроен.' });
        return;
      }

      const existingSameEmail = db
        .prepare('SELECT id FROM users WHERE email = ?')
        .get(email) as { id: number } | undefined;

      if (existingSameEmail) {
        adminId = Number(existingSameEmail.id);
        db.prepare(
          "UPDATE users SET name = ?, role = 'admin', password_hash = ?, must_change_password = 0, updated_at = ? WHERE id = ?",
        ).run(name, passwordHash, nowIso, adminId);
      } else {
        const insert = db
          .prepare(
            `INSERT INTO users (email, name, secondary_contact, role, password_hash, must_change_password, created_at, updated_at)
             VALUES (?, ?, '', 'admin', ?, 0, ?, ?)`,
          )
          .run(email, name, passwordHash, nowIso, nowIso);
        adminId = Number(insert.lastInsertRowid);
      }

      db.exec('COMMIT');
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      res.status(500).json({ error: 'Не удалось создать аккаунт собственника.' });
      return;
    }

    const adminRow = db.prepare('SELECT * FROM users WHERE id = ?').get(adminId) as unknown as DbUserRow;
    const session = createSession(adminId);
    setSessionCookie(res, req, session.token, session.expiresAt);

    res.status(201).json({
      ok: true,
      user: toSafeUser(adminRow),
      sessionToken: session.token,
    });
  });
}
