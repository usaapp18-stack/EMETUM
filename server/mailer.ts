import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { getDb } from './db.ts';

export interface MailDispatchResult {
  status: 'sent' | 'queued_no_smtp' | 'failed';
  error?: string;
}

interface SmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

function getSmtpSettings(): SmtpSettings | null {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT || 465);
  const secureEnv = (process.env.SMTP_SECURE || '').trim().toLowerCase();
  const secure = secureEnv ? secureEnv === 'true' : port === 465;
  const from = (process.env.SMTP_FROM || `EMETUM <${user}>`).trim();

  return { host, port, secure, user, pass, from };
}

export function isSmtpConfigured(): boolean {
  return getSmtpSettings() !== null;
}

export function getPublicAppUrl(fallbackOrigin?: string): string {
  const configured = (
    process.env.PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    process.env.VITE_SITE_URL ||
    fallbackOrigin ||
    'https://emetum.ru'
  ).trim();
  return configured.replace(/\/+$/, '');
}

let cachedTransporter: Transporter | null = null;
let cachedConfigSignature = '';

function getTransporter(settings: SmtpSettings): Transporter {
  const signature = `${settings.host}:${settings.port}:${settings.secure}:${settings.user}`;
  if (cachedTransporter && cachedConfigSignature === signature) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    auth: {
      user: settings.user,
      pass: settings.pass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  cachedConfigSignature = signature;
  return cachedTransporter;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function recordOutbox(
  recipientEmail: string,
  template: string,
  subject: string,
  status: MailDispatchResult['status'],
  errorMessage = '',
): void {
  try {
    const db = getDb();
    db.prepare(
      'INSERT INTO email_outbox (recipient_email, template, subject, status, error_message, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run(recipientEmail, template, subject, status, errorMessage.slice(0, 500), new Date().toISOString());
  } catch {
    // Outbox telemetry failure must never break request lifecycle
  }
}

async function dispatchEmail(params: {
  to: string;
  template: string;
  subject: string;
  text: string;
  html: string;
}): Promise<MailDispatchResult> {
  const settings = getSmtpSettings();
  if (!settings) {
    recordOutbox(params.to, params.template, params.subject, 'queued_no_smtp');
    return { status: 'queued_no_smtp' };
  }

  try {
    const transporter = getTransporter(settings);
    await transporter.sendMail({
      from: settings.from,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    recordOutbox(params.to, params.template, params.subject, 'sent');
    return { status: 'sent' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'SMTP error';
    recordOutbox(params.to, params.template, params.subject, 'failed', msg);
    console.error(`[mailer] Failed template=${params.template}:`, msg);
    return { status: 'failed', error: msg };
  }
}

function renderEmailShell(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="ru">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#F3F4F1;color:#202623;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid rgba(32,38,35,0.14);border-top:3px solid #197A59;">
    <tr>
      <td style="padding:28px 32px 18px 32px;border-bottom:1px solid rgba(32,38,35,0.10);">
        <div style="font-size:12px;font-weight:700;letter-spacing:0.14em;color:#136045;text-transform:uppercase;">EMETUM</div>
        <h1 style="margin:10px 0 0 0;font-size:21px;line-height:1.25;font-weight:700;color:#202623;">${escapeHtml(title)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 32px 28px 32px;font-size:15px;line-height:1.6;color:#2C3430;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px;background:#F7F8F5;border-top:1px solid rgba(32,38,35,0.08);font-size:12px;line-height:1.5;color:#4B544F;">
        Это автоматическое письмо системы EMETUM. Пожалуйста, не отвечайте на него — все ответы и обсуждения по задаче доступны в вашем личном кабинете.
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendNewAccountInquiryEmail(params: {
  to: string;
  name: string;
  inquiryCode: string;
  subject: string;
  tempPassword: string;
  baseUrl: string;
}): Promise<MailDispatchResult> {
  const loginUrl = `${params.baseUrl}/login`;
  const emailSubject = `[${params.inquiryCode}] Заявка принята и доступ в личный кабинет EMETUM`;

  const text = [
    `Здравствуйте, ${params.name}!`,
    '',
    `Мы получили вашу заявку ${params.inquiryCode}: ${params.subject}.`,
    'Для вас автоматически создан личный кабинет, где можно отслеживать статус, читать ответы команды и ход проекта.',
    '',
    `Ссылка для входа: ${loginUrl}`,
    `Логин (email): ${params.to}`,
    `Временный пароль: ${params.tempPassword}`,
    '',
    'При первом входе система попросит заменить временный пароль на постоянный.',
  ].join('\n');

  const html = renderEmailShell(
    `Заявка ${params.inquiryCode} принята`,
    `<p style="margin:0 0 14px 0;">Здравствуйте, <strong>${escapeHtml(params.name)}</strong>!</p>
     <p style="margin:0 0 14px 0;">Мы получили вашу заявку <strong>${escapeHtml(params.inquiryCode)}</strong> (${escapeHtml(params.subject)}).</p>
     <p style="margin:0 0 18px 0;">Для вас автоматически создан личный кабинет — там вы сможете следить за разбором задачи, общаться с командой и видеть этапы реализации.</p>
     <div style="margin:0 0 20px 0;padding:16px 18px;background:#F3F4F1;border:1px solid rgba(32,38,35,0.14);">
       <div style="font-size:12px;color:#4B544F;margin-bottom:6px;">Данные для первого входа</div>
       <div style="margin-bottom:4px;"><strong>Логин:</strong> ${escapeHtml(params.to)}</div>
       <div><strong>Временный пароль:</strong> <code style="font-family:monospace;font-size:14px;background:#FFFFFF;padding:2px 6px;border:1px solid rgba(32,38,35,0.14);">${escapeHtml(params.tempPassword)}</code></div>
     </div>
     <p style="margin:0 0 18px 0;">
       <a href="${escapeHtml(loginUrl)}" style="display:inline-block;padding:12px 22px;background:#197A59;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;">Войти в личный кабинет →</a>
     </p>
     <p style="margin:0;font-size:13px;color:#4B544F;">После первой авторизации система сразу предложит сменить временный пароль на ваш постоянный.</p>`,
  );

  return dispatchEmail({
    to: params.to,
    template: 'new_account_inquiry',
    subject: emailSubject,
    text,
    html,
  });
}

export async function sendExistingAccountInquiryEmail(params: {
  to: string;
  name: string;
  inquiryCode: string;
  subject: string;
  baseUrl: string;
}): Promise<MailDispatchResult> {
  const loginUrl = `${params.baseUrl}/login`;
  const emailSubject = `[${params.inquiryCode}] Новая заявка добавлена в ваш кабинет EMETUM`;

  const text = [
    `Здравствуйте, ${params.name}!`,
    '',
    `Мы получили вашу новую заявку ${params.inquiryCode}: ${params.subject}.`,
    'Она уже привязана к вашему существующему личному кабинету (текущий пароль не изменялся).',
    '',
    `Перейти в личный кабинет: ${loginUrl}`,
  ].join('\n');

  const html = renderEmailShell(
    `Заявка ${params.inquiryCode} добавлена в кабинет`,
    `<p style="margin:0 0 14px 0;">Здравствуйте, <strong>${escapeHtml(params.name)}</strong>!</p>
     <p style="margin:0 0 14px 0;">Мы получили вашу новую заявку <strong>${escapeHtml(params.inquiryCode)}</strong> (${escapeHtml(params.subject)}) и привязали её к вашему личному кабинету.</p>
     <p style="margin:0 0 18px 0;font-size:14px;color:#4B544F;">Ваш прежний пароль не изменялся. Если забыли пароль, его можно восстановить на странице входа.</p>
     <p style="margin:0;">
       <a href="${escapeHtml(loginUrl)}" style="display:inline-block;padding:12px 22px;background:#197A59;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;">Открыть личный кабинет →</a>
     </p>`,
  );

  return dispatchEmail({
    to: params.to,
    template: 'existing_account_inquiry',
    subject: emailSubject,
    text,
    html,
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
  expiresMinutes: number;
}): Promise<MailDispatchResult> {
  const emailSubject = 'Восстановление пароля от личного кабинета EMETUM';

  const text = [
    `Здравствуйте, ${params.name}!`,
    '',
    'Вы запросили восстановление пароля от личного кабинета EMETUM.',
    `Перейдите по ссылке (действует ${params.expiresMinutes} минут):`,
    params.resetUrl,
    '',
    'Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.',
  ].join('\n');

  const html = renderEmailShell(
    'Восстановление пароля',
    `<p style="margin:0 0 14px 0;">Здравствуйте, <strong>${escapeHtml(params.name)}</strong>!</p>
     <p style="margin:0 0 18px 0;">Мы получили запрос на сброс пароля для вашего аккаунта <strong>${escapeHtml(params.to)}</strong>. Ссылка действительна в течение ${params.expiresMinutes} минут.</p>
     <p style="margin:0 0 18px 0;">
       <a href="${escapeHtml(params.resetUrl)}" style="display:inline-block;padding:12px 22px;background:#197A59;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;">Задать новый пароль →</a>
     </p>
     <p style="margin:0;font-size:13px;color:#4B544F;">Если вы не запрашивали восстановление доступа, просто проигнорируйте это письмо.</p>`,
  );

  return dispatchEmail({
    to: params.to,
    template: 'password_reset',
    subject: emailSubject,
    text,
    html,
  });
}

export async function sendPortalUpdateEmail(params: {
  to: string;
  name: string;
  heading: string;
  previewText: string;
  baseUrl: string;
}): Promise<MailDispatchResult> {
  const cabinetUrl = `${params.baseUrl}/cabinet`;
  const emailSubject = `EMETUM: ${params.heading}`;

  const text = [
    `Здравствуйте, ${params.name}!`,
    '',
    params.previewText,
    '',
    `Открыть личный кабинет: ${cabinetUrl}`,
  ].join('\n');

  const html = renderEmailShell(
    params.heading,
    `<p style="margin:0 0 14px 0;">Здравствуйте, <strong>${escapeHtml(params.name)}</strong>!</p>
     <p style="margin:0 0 18px 0;">${escapeHtml(params.previewText)}</p>
     <p style="margin:0;">
       <a href="${escapeHtml(cabinetUrl)}" style="display:inline-block;padding:12px 22px;background:#197A59;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;">Перейти в личный кабинет →</a>
     </p>`,
  );

  return dispatchEmail({
    to: params.to,
    template: 'portal_update',
    subject: emailSubject,
    text,
    html,
  });
}

export async function sendOwnerNotificationEmail(params: {
  inquiryCode: string;
  clientName: string;
  clientEmail: string;
  secondaryContact: string;
  subject: string;
  message: string;
  baseUrl: string;
}): Promise<MailDispatchResult> {
  const recipient = (
    process.env.INQUIRY_NOTIFY_EMAIL ||
    process.env.ADMIN_EMAIL ||
    process.env.SMTP_USER ||
    ''
  ).trim();
  if (!recipient) {
    return { status: 'queued_no_smtp' };
  }

  const adminUrl = `${params.baseUrl}/admin`;
  const emailSubject = `[${params.inquiryCode}] Новая заявка EMETUM: ${params.subject}`;

  const text = [
    `Новая заявка ${params.inquiryCode}`,
    `Тема: ${params.subject}`,
    `Клиент: ${params.clientName}`,
    `Email: ${params.clientEmail || 'не указан'}`,
    params.secondaryContact ? `Доп. контакт: ${params.secondaryContact}` : '',
    '',
    params.message,
    '',
    `Открыть админку: ${adminUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  const html = renderEmailShell(
    `Новая заявка ${params.inquiryCode}`,
    `<p style="margin:0 0 10px 0;"><strong>Тема:</strong> ${escapeHtml(params.subject)}</p>
     <p style="margin:0 0 6px 0;"><strong>Клиент:</strong> ${escapeHtml(params.clientName)}</p>
     <p style="margin:0 0 6px 0;"><strong>Email:</strong> ${escapeHtml(params.clientEmail || 'не указан')}</p>
     ${
       params.secondaryContact
         ? `<p style="margin:0 0 14px 0;"><strong>Доп. контакт:</strong> ${escapeHtml(params.secondaryContact)}</p>`
         : '<div style="height:8px;"></div>'
     }
     <div style="margin:0 0 18px 0;padding:14px 16px;background:#F3F4F1;border:1px solid rgba(32,38,35,0.14);white-space:pre-line;">${escapeHtml(params.message)}</div>
     <p style="margin:0;">
       <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:12px 22px;background:#202623;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;">Открыть в админке →</a>
     </p>`,
  );

  return dispatchEmail({
    to: recipient,
    template: 'owner_new_inquiry',
    subject: emailSubject,
    text,
    html,
  });
}

export async function sendOwnerActivityEmail(params: {
  heading: string;
  clientName: string;
  clientEmail: string;
  details: string;
  baseUrl: string;
}): Promise<MailDispatchResult> {
  const recipient = (
    process.env.INQUIRY_NOTIFY_EMAIL ||
    process.env.ADMIN_EMAIL ||
    process.env.SMTP_USER ||
    ''
  ).trim();
  if (!recipient) {
    return { status: 'queued_no_smtp' };
  }

  const adminUrl = `${params.baseUrl}/admin`;
  const emailSubject = `EMETUM ЛК: ${params.heading}`;

  const text = [
    params.heading,
    `Клиент: ${params.clientName} (${params.clientEmail})`,
    '',
    params.details,
    '',
    `Открыть админку: ${adminUrl}`,
  ].join('\n');

  const html = renderEmailShell(
    params.heading,
    `<p style="margin:0 0 10px 0;"><strong>Клиент:</strong> ${escapeHtml(params.clientName)} (${escapeHtml(params.clientEmail)})</p>
     <div style="margin:0 0 18px 0;padding:14px 16px;background:#F3F4F1;border:1px solid rgba(32,38,35,0.14);white-space:pre-line;">${escapeHtml(params.details)}</div>
     <p style="margin:0;">
       <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:12px 22px;background:#202623;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;">Открыть в админке →</a>
     </p>`,
  );

  return dispatchEmail({
    to: recipient,
    template: 'owner_portal_activity',
    subject: emailSubject,
    text,
    html,
  });
}

