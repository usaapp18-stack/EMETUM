function readEnv(key: string): string {
  const metaEnv =
    typeof import.meta !== 'undefined'
      ? (import.meta as { env?: Record<string, string | undefined> }).env
      : undefined;
  const nodeEnv = typeof process !== 'undefined' ? process.env : undefined;
  return (metaEnv?.[key] || nodeEnv?.[key] || '').trim();
}

const rawWhatsapp = readEnv('VITE_WHATSAPP_NUMBER');
const whatsappDigits = rawWhatsapp.replace(/\D/g, '');

export const COMPANY_INFO = {
  brand: 'EMETUM',
  tagline: 'От идеи до реализации — это EMETUM',
  siteUrl: (readEnv('VITE_SITE_URL') || 'https://emetum.ru').replace(/\/+$/, ''),
  email: readEnv('VITE_CONTACT_EMAIL') || 'hello@emetum.ru',
  telegramHandle: readEnv('VITE_TELEGRAM_HANDLE') || '@emetum_team',
  get telegramUrl() {
    const clean = this.telegramHandle.replace(/^@/, '');
    return `https://t.me/${clean}`;
  },
  whatsappNumber: rawWhatsapp,
  whatsappNote: 'WhatsApp — только для сообщений',
  whatsappUrl: whatsappDigits.length >= 10 ? `https://wa.me/${whatsappDigits}` : '',
  legalSummary:
    readEnv('VITE_LEGAL_INFO') ||
    'Группа бизнес-IT специалистов EMETUM · Работаем по договору и NDA',
  workingHours: 'Пн–Пт, 10:00–19:00 МСК',
  responseTime: 'Отвечаем в течение рабочего дня',
  region: 'Работаем с компаниями по всей России и СНГ',
};
