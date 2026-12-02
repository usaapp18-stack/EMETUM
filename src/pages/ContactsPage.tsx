import React, { useState, useEffect, useMemo } from 'react';
import { Mail, Send, MessageSquare, Clock, CheckCircle2 } from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { Button } from '../components/ui/Button';
import { AppLink } from '../components/ui/AppLink';
import { ProductSelect } from '../components/ui/ProductSelect';
import { PRODUCTS } from '../data/products';
import { COMPANY_INFO } from '../config/company';

interface ContactsPageProps {
  onNavigate: (path: string) => void;
  preselectedProductId?: string;
}

type InquiryKind = 'product' | 'custom' | 'general';

export const ContactsPage: React.FC<ContactsPageProps> = ({
  onNavigate,
  preselectedProductId,
}) => {
  const readyProducts = useMemo(() => PRODUCTS.filter((p) => !p.isCustom), []);
  const matchedProduct = useMemo(
    () => readyProducts.find((p) => p.id === preselectedProductId),
    [readyProducts, preselectedProductId]
  );

  const [inquiryKind, setInquiryKind] = useState<InquiryKind>('product');
  const [selectedProductId, setSelectedProductId] = useState<string>(
    matchedProduct?.id || readyProducts[0]?.id || ''
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [secondaryContact, setSecondaryContact] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [consent, setConsent] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    id: string;
    subject: string;
    accountCreated: boolean;
    emailDelivery: string;
  } | null>(null);

  useEffect(() => {
    if (matchedProduct) {
      setInquiryKind('product');
      setSelectedProductId(matchedProduct.id);
      setReceipt(null);
    }
  }, [matchedProduct]);

  const activeProduct = readyProducts.find((p) => p.id === selectedProductId);

  const computedSubject =
    inquiryKind === 'product' && activeProduct
      ? `Подключение и демо: ${activeProduct.name}`
      : inquiryKind === 'custom'
      ? 'Разработка системы под заказ'
      : 'Общий вопрос в EMETUM';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!name.trim() || name.trim().length < 2 || name.trim().length > 120) {
      setError('Укажите, как к вам обращаться (от 2 до 120 символов).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError('Укажите корректный email — на него придут ответ и доступ в личный кабинет.');
      return;
    }
    if (message.trim().length < 10 || message.trim().length > 3000) {
      setError('Пожалуйста, кратко опишите вопрос или задачу (от 10 до 3000 символов).');
      return;
    }
    if (!consent) {
      setError('Подтвердите согласие с Политикой конфиденциальности.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: inquiryKind,
          subject: computedSubject,
          productId: inquiryKind === 'product' ? selectedProductId : undefined,
          name: name.trim(),
          email: trimmedEmail,
          secondaryContact: secondaryContact.trim(),
          message: message.trim(),
          consent,
          website,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Не удалось отправить обращение. Попробуйте ещё раз.');
        return;
      }

      setReceipt({
        id: data.id,
        subject: computedSubject,
        accountCreated: Boolean(data.accountCreated),
        emailDelivery: typeof data.emailDelivery === 'string' ? data.emailDelivery : 'queued_no_smtp',
      });
      setMessage('');
    } catch {
      setError('Ошибка сети. Напишите нам напрямую на почту или в Telegram.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      {/* Header */}
      <SectionContainer paddingY="md">
        <div className="max-w-3xl">
          <span className="rule-accent mb-4" aria-hidden="true" />
          <h1 className="typo-h1 text-[#202623] tracking-tight">
            {matchedProduct ? `Подключение ${matchedProduct.name}` : 'Контакты и связь'}
          </h1>
          <p className="typo-subtitle text-[#4B544F] mt-4 sm:mt-5">
            {matchedProduct ? (
              `Оставьте контакты — покажем ${matchedProduct.name} в работе на вашем примере и обсудим индивидуальные условия запуска.`
            ) : (
              'Обсудите с командой разработку системы под процессы вашей компании, адаптацию готовых продуктов или аудит текущих таблиц — без шаблонных тарифов.'
            )}
          </p>
        </div>
      </SectionContainer>

      {/* Main Content: Direct Channels Left + Form Right */}
      <SectionContainer paddingY="md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Direct Channels Info */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            <h2 className="typo-h3 text-[#202623] tracking-tight">
              Прямые каналы связи
            </h2>

            <div className="divide-y divide-[#202623]/12 border-y border-[#202623]/14">
              <div className="py-5 flex items-start gap-4">
                <Mail size={19} strokeWidth={1.75} className="text-[#136045] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <span className="text-xs font-semibold text-[#4B544F] block mb-0.5">
                    Электронная почта
                  </span>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="typo-body font-bold text-[#202623] hover:text-[#136045] transition-colors"
                  >
                    {COMPANY_INFO.email}
                  </a>
                  <p className="typo-body-sm text-[#4B544F] mt-1">
                    Для описания задачи, документов, договоров и вопросов по запуску.
                  </p>
                </div>
              </div>

              <div className="py-5 flex items-start gap-4">
                <Send size={19} strokeWidth={1.75} className="text-[#136045] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <span className="text-xs font-semibold text-[#4B544F] block mb-0.5">
                    Telegram
                  </span>
                  <a
                    href={COMPANY_INFO.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="typo-body font-bold text-[#202623] hover:text-[#136045] transition-colors"
                  >
                    {COMPANY_INFO.telegramHandle}
                  </a>
                  <p className="typo-body-sm text-[#4B544F] mt-1">
                    Оперативное обсуждение проекта напрямую с командой EMETUM.
                  </p>
                </div>
              </div>

              {COMPANY_INFO.whatsappUrl && (
                <div className="py-5 flex items-start gap-4">
                  <MessageSquare size={19} strokeWidth={1.75} className="text-[#136045] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <span className="text-xs font-semibold text-[#4B544F] block mb-0.5">
                      WhatsApp · только сообщения
                    </span>
                    <a
                      href={COMPANY_INFO.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="typo-body font-bold text-[#202623] hover:text-[#136045] transition-colors"
                    >
                      {COMPANY_INFO.whatsappNumber}
                    </a>
                    <p className="typo-body-sm text-[#4B544F] mt-1">
                      Удобный канал для переписки без лишних звонков.
                    </p>
                  </div>
                </div>
              )}

              <div className="py-5 flex items-start gap-4">
                <Clock size={19} strokeWidth={1.75} className="text-[#136045] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <span className="text-xs font-semibold text-[#4B544F] block mb-0.5">
                    График, статус и формат
                  </span>
                  <p className="typo-body font-bold text-[#202623]">
                    {COMPANY_INFO.workingHours}
                  </p>
                  <p className="typo-body-sm text-[#4B544F] mt-1">
                    {COMPANY_INFO.responseTime}. {COMPANY_INFO.region}.
                  </p>
                  <p className="text-xs text-[#4B544F] mt-2 pt-2 border-t border-[#202623]/10">
                    {COMPANY_INFO.legalSummary}
                  </p>
                </div>
              </div>
            </div>

            <p className="typo-body-sm text-[#4B544F] leading-relaxed">
              На обращения отвечают специалисты, которые с 2006 года проектировали и поддерживали системы в собственных бизнесах — без лишних этапов согласования.
            </p>
          </div>

          {/* Direct Working Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-5 sm:p-10 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] space-y-5"
              aria-label="Форма обращения в EMETUM"
            >
              <div>
                <h2 className="typo-h3 text-[#202623] tracking-tight">
                  Оставить заявку
                </h2>
                <p className="typo-body-sm text-[#4B544F] mt-1">
                  Выберите тему и оставьте контакт — вернёмся с ответом в рабочий день.
                </p>
              </div>

              {/* Topic Switch */}
              <div>
                <span className="block typo-body-sm font-semibold text-[#202623] mb-2">
                  Тема обращения
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 bg-[#F3F4F1] border border-[#202623]/12">
                  <button
                    type="button"
                    onClick={() => setInquiryKind('product')}
                    className={`min-h-[44px] px-3 py-2.5 text-xs font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer ${
                      inquiryKind === 'product'
                        ? 'bg-[#202623] text-[#54CFA3]'
                        : 'text-[#2C3430] hover:text-[#202623]'
                    }`}
                  >
                    Готовый продукт
                  </button>
                  <button
                    type="button"
                    onClick={() => setInquiryKind('custom')}
                    className={`min-h-[44px] px-3 py-2.5 text-xs font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer ${
                      inquiryKind === 'custom'
                        ? 'bg-[#202623] text-[#54CFA3]'
                        : 'text-[#2C3430] hover:text-[#202623]'
                    }`}
                  >
                    Под заказ
                  </button>
                  <button
                    type="button"
                    onClick={() => setInquiryKind('general')}
                    className={`min-h-[44px] px-3 py-2.5 text-xs font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer ${
                      inquiryKind === 'general'
                        ? 'bg-[#202623] text-[#54CFA3]'
                        : 'text-[#2C3430] hover:text-[#202623]'
                    }`}
                  >
                    Общий вопрос
                  </button>
                </div>
              </div>

              {/* Product selector when kind === 'product' */}
              {inquiryKind === 'product' && (
                <div>
                  <label
                    id="contact-product-label"
                    htmlFor="contact-product"
                    className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                  >
                    Какой продукт вас интересует
                  </label>
                  <ProductSelect
                    id="contact-product"
                    labelId="contact-product-label"
                    products={readyProducts}
                    value={selectedProductId}
                    onChange={setSelectedProductId}
                  />
                </div>
              )}

              {/* Скрытое поле защиты от спам-ботов */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Ваш сайт</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block typo-body-sm font-semibold text-[#202623] mb-1.5">
                    Имя <span className="text-[#136045]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ваше имя"
                    className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block typo-body-sm font-semibold text-[#202623] mb-1.5">
                    Email для связи и ЛК <span className="text-[#136045]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.ru"
                    className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-secondary" className="block typo-body-sm font-semibold text-[#202623] mb-1.5">
                  Telegram или телефон (необязательно)
                </label>
                <input
                  id="contact-secondary"
                  name="secondaryContact"
                  type="text"
                  maxLength={160}
                  value={secondaryContact}
                  onChange={(e) => setSecondaryContact(e.target.value)}
                  placeholder="@username или +7 900 000-00-00"
                  className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body"
                />
                <p className="text-xs text-[#4B544F] mt-1.5">
                  На указанный email придёт подтверждение заявки и данные для входа в личный кабинет.
                </p>
              </div>

              <div>
                <label htmlFor="contact-msg" className="block typo-body-sm font-semibold text-[#202623] mb-1.5">
                  Комментарий или задача <span className="text-[#136045]">*</span>
                </label>
                <textarea
                  id="contact-msg"
                  name="message"
                  rows={4}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    inquiryKind === 'product' && activeProduct
                      ? `Расскажите о вашей задаче и как удобно протестировать ${activeProduct.name}...`
                      : 'Кратко опишите ваш процесс, идею или задачу — условия обсудим индивидуально...'
                  }
                  className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body resize-y"
                />
              </div>

              <label className="flex items-start gap-3 cursor-pointer py-1.5 min-h-[44px]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 w-4 h-4 shrink-0 accent-[#197A59] border-[#202623]/30"
                />
                <span className="text-xs sm:typo-body-sm text-[#4B544F] leading-relaxed">
                  Согласен на обработку контактных данных в соответствии с{' '}
                  <AppLink
                    to="/privacy"
                    onNavigate={onNavigate}
                    className="text-[#202623] font-semibold underline underline-offset-2 decoration-[#197A59] hover:text-[#136045]"
                  >
                    Политикой конфиденциальности
                  </AppLink>
                  .
                </span>
              </label>

              {error && (
                <p className="typo-body-sm text-red-700 font-medium" role="alert">
                  {error}
                </p>
              )}

              <div className="pt-1 space-y-2.5">
                <span className="btn-glow-cyan w-full sm:w-auto">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={submitting}
                    className="w-full sm:w-auto justify-center"
                  >
                    Отправить заявку →
                  </Button>
                </span>
                <p className="text-xs text-[#4B544F]">
                  Конфиденциально · Без навязчивых звонков · Индивидуальные условия под задачу
                </p>
              </div>

              {receipt && (
                <div
                  className="mt-4 p-4 sm:p-5 bg-[#E7EAE4] border border-[#136045]/45 flex items-start gap-3"
                  role="status"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#136045] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <div className="space-y-2">
                    <p className="typo-body-sm font-bold text-[#202623]">
                      Заявка <span className="font-mono tabular-nums text-[#136045]">{receipt.id}</span> принята
                    </p>
                    <p className="text-xs sm:typo-body-sm text-[#4B544F] leading-relaxed">
                      Тема: {receipt.subject}.{' '}
                      {receipt.accountCreated
                        ? 'Для вас автоматически создан личный кабинет (логин — указанный email).'
                        : 'Заявка привязана к вашему существующему личному кабинету.'}{' '}
                      {receipt.emailDelivery === 'sent'
                        ? 'Письмо с подтверждением и данными для входа отправлено на вашу почту.'
                        : 'Отправка писем с паролем заработает сразу после подключения почты Beget при публикации сайта.'}
                    </p>
                    <div className="pt-0.5">
                      <AppLink
                        to="/login"
                        onNavigate={onNavigate}
                        className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.06em] text-[#136045] hover:text-[#183B2E] transition-colors"
                      >
                        Войти в личный кабинет →
                      </AppLink>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
};
