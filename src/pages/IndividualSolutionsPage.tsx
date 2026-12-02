import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Button } from '../components/ui/Button';
import { AppLink } from '../components/ui/AppLink';
import { FaqAccordion } from '../components/ui/FaqAccordion';
import { CustomArchitectureVisual } from '../components/visuals/CustomArchitectureVisual';

interface IndividualSolutionsPageProps {
  onNavigate?: (path: string) => void;
}

const DIRECTIONS = [
  {
    id: 'automation',
    title: 'Автоматизация бизнес-процессов',
    summary: 'Убрать ручную работу, сведение разрозненных таблиц, переписки и повторяющиеся ошибки в операционке.',
  },
  {
    id: 'tools',
    title: 'Финансовый и управленческий учёт',
    summary: 'Системы контроля денег, маржи, склада, производства, логистики, смен и закрытые рабочие порталы.',
  },
  {
    id: 'idea',
    title: 'Реализация проекта от идеи до запуска',
    summary: 'Разобрать задачу на языке экономики, спроектировать архитектуру, запустить сервис и обучить команду.',
  },
] as const;

export const IndividualSolutionsPage: React.FC<IndividualSolutionsPageProps> = ({ onNavigate }) => {
  const [selectedDirection, setSelectedDirection] = useState<string>(DIRECTIONS[0].title);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [secondaryContact, setSecondaryContact] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    description?: string;
    consent?: string;
    server?: string;
  }>({});

  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    id: string;
    direction: string;
    accountCreated: boolean;
    emailDelivery: string;
  } | null>(null);

  const scrollToForm = () => {
    const el = document.getElementById('project-form-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectDirection = (title: string) => {
    setSelectedDirection(title);
    scrollToForm();
  };

  const validate = () => {
    const newErrors: typeof errors = {};
    const trimmedEmail = email.trim().toLowerCase();
    if (!name.trim() || name.trim().length < 2 || name.trim().length > 120) {
      newErrors.name = 'Укажите, как к вам обращаться (от 2 до 120 символов)';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      newErrors.email = 'Укажите корректный email — на него придут ответ и доступ в личный кабинет';
    }
    if (!description.trim() || description.trim().length < 15 || description.trim().length > 3000) {
      newErrors.description = 'Опишите задачу или текущий процесс (от 15 до 3000 символов)';
    }
    if (!consent) {
      newErrors.consent = 'Требуется согласие на обработку персональных данных';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setErrors({});
    setReceipt(null);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'custom',
          subject: selectedDirection,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          secondaryContact: secondaryContact.trim(),
          message: description.trim(),
          consent,
          website,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrors({ server: data?.error || 'Не удалось отправить заявку. Попробуйте снова.' });
        return;
      }

      setReceipt({
        id: data.id,
        direction: selectedDirection,
        accountCreated: Boolean(data.accountCreated),
        emailDelivery: typeof data.emailDelivery === 'string' ? data.emailDelivery : 'queued_no_smtp',
      });
      setDescription('');
    } catch {
      setErrors({ server: 'Ошибка сети при отправке заявки.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      {/* Hero */}
      <SectionContainer paddingY="md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold text-[#136045] mb-3 block">
              От идеи до реализации · Опыт с 2006 года
            </span>

            <h1 className="typo-h1 text-[#202623] tracking-tight text-balance">
              Системы под логику и экономику вашей компании.
            </h1>

            <p className="typo-subtitle text-[#4B544F] mt-6 max-w-xl leading-relaxed">
              Финансы, учёт, производство, логистика, аналитика и внутренние порталы. Мы не загоняем бизнес в шаблонные тарифы и коробочные компромиссы — проектируем надёжные инструменты строго под ваши процессы.
            </p>

            <div className="mt-8">
              <span className="btn-glow-cyan">
                <Button variant="primary" size="lg" onClick={scrollToForm}>
                  Разобрать вашу задачу →
                </Button>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-[#E7EAE4] border border-[#202623]/12 p-5 sm:p-6">
              <CustomArchitectureVisual theme="light" />
            </div>
          </div>
        </div>
      </SectionContainer>

      {/* Направления */}
      <SectionContainer paddingY="sm">
        <div className="mb-8 sm:mb-10">
          <SectionHeading
            title="С чем чаще всего обращаются"
            subtitle="Нажмите на подходящий вариант — тема сразу подставится в форму заявки."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {DIRECTIONS.map((dir) => {
            const isSelected = selectedDirection === dir.title;
            return (
              <button
                key={dir.id}
                type="button"
                onClick={() => handleSelectDirection(dir.title)}
                className={`text-left pt-5 pb-2 border-t-2 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#136045] ${
                  isSelected
                    ? 'border-[#197A59]'
                    : 'border-[#202623]/16 hover:border-[#136045]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="typo-h4 text-[#202623] font-bold">
                    {dir.title}
                  </h3>
                  {isSelected && (
                    <span className="text-xs font-bold text-[#136045] shrink-0">
                      Выбрано
                    </span>
                  )}
                </div>
                <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                  {dir.summary}
                </p>
              </button>
            );
          })}
        </div>
      </SectionContainer>

      {/* Порядок работы — 3 шага к запуску */}
      <SectionContainer paddingY="md">
        <div className="mb-8 sm:mb-10">
          <SectionHeading
            title="Как строится работа над системой"
            subtitle="Спокойный и прозрачный цикл без паралича текущих процессов вашей команды."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="border-t border-[#202623]/18 pt-6">
            <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block mb-2">
              01 · Разбор процесса
            </span>
            <h4 className="typo-h4 text-[#202623] mb-2 font-bold">
              Вы описываете задачу своими словами
            </h4>
            <p className="typo-body-sm text-[#4B544F] leading-relaxed">
              Готовое техническое задание не нужно — достаточно показать текущие таблицы, узкие места и то, где компания теряет время или деньги.
            </p>
          </div>

          <div className="border-t border-[#202623]/18 pt-6">
            <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block mb-2">
              02 · Индивидуальные условия
            </span>
            <h4 className="typo-h4 text-[#202623] mb-2 font-bold">
              Архитектура без шаблонных тарифов
            </h4>
            <p className="typo-body-sm text-[#4B544F] leading-relaxed">
              Фиксируем логику расчётов, права доступа, этапы и индивидуальные условия строго под масштаб именно вашего бизнеса.
            </p>
          </div>

          <div className="border-t border-[#202623]/18 pt-6">
            <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block mb-2">
              03 · Запуск и сопровождение
            </span>
            <h4 className="typo-h4 text-[#202623] mb-2 font-bold">
              Запуск и опора для команды
            </h4>
            <p className="typo-body-sm text-[#4B544F] leading-relaxed">
              Поэтапно запускаем рабочий сервис, обучаем сотрудников за один день и сопровождаем проект после внедрения.
            </p>
          </div>
        </div>
      </SectionContainer>

      {/* Частые вопросы (FAQ) */}
      <SectionContainer paddingY="md">
        <div className="mb-8 sm:mb-10">
          <SectionHeading
            title="Частые вопросы перед стартом"
            subtitle="Коротко о надёжности данных, индивидуальных условиях, сроках и широте задач."
          />
        </div>
        <FaqAccordion />
      </SectionContainer>

      {/* Форма обсуждения проекта */}
      <div id="project-form-section" className="w-full bg-gradient-to-b from-[#F3F4F1] via-[#E7EAE4] to-[#F3F4F1]">
        <SectionContainer paddingY="lg">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8 sm:mb-10">
              <span className="rule-accent mx-auto mb-4" aria-hidden="true" />
              <h2 className="typo-h2 text-[#202623] tracking-tight">
                Разобрать вашу задачу
              </h2>
              <p className="typo-body text-[#4B544F] mt-3">
                Оцениваем состав работ и условия индивидуально под задачу — без шаблонных тарифов и навязчивых звонков.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-5 sm:p-10 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] space-y-6"
              aria-label="Форма обсуждения проекта"
            >
              {/* Тема / Направление */}
              <div>
                <span className="block typo-body-sm font-semibold text-[#202623] mb-2">
                  Направление задачи
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 border-b border-[#202623]/14 gap-2">
                  {DIRECTIONS.map((dir) => {
                    const isActive = selectedDirection === dir.title;
                    return (
                      <button
                        key={dir.id}
                        type="button"
                        onClick={() => setSelectedDirection(dir.title)}
                        className={`min-h-[44px] pb-2.5 pt-2 text-xs text-left transition-colors cursor-pointer border-b-2 -mb-px ${
                          isActive
                            ? 'text-[#202623] border-[#197A59] font-bold'
                            : 'text-[#4B544F] border-transparent hover:text-[#202623]'
                        }`}
                      >
                        {dir.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Скрытое поле защиты от спам-ботов */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="custom-website">Ваш сайт</label>
                <input
                  id="custom-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {/* Имя */}
              <div>
                <label
                  htmlFor="user-name"
                  className="block typo-body-sm font-semibold text-[#202623] mb-2"
                >
                  Имя <span className="text-[#136045]">*</span>
                </label>
                <input
                  id="user-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  value={name}
                  aria-required="true"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'user-name-error' : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  placeholder="Как к вам обращаться"
                  className={`w-full px-4 py-3 bg-[#E7EAE4] text-[#202623] border ${
                    errors.name ? 'border-red-600' : 'border-[#202623]/20'
                  } focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body transition-colors`}
                />
                {errors.name && (
                  <p id="user-name-error" className="mt-1.5 typo-body-sm text-red-700 font-medium">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email и дополнительный контакт */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="user-email"
                    className="block typo-body-sm font-semibold text-[#202623] mb-2"
                  >
                    Email для связи и ЛК <span className="text-[#136045]">*</span>
                  </label>
                  <input
                    id="user-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={160}
                    value={email}
                    aria-required="true"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'user-email-error' : undefined}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors({ ...errors, email: undefined });
                    }}
                    placeholder="name@company.ru"
                    className={`w-full px-4 py-3 bg-[#E7EAE4] text-[#202623] border ${
                      errors.email ? 'border-red-600' : 'border-[#202623]/20'
                    } focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body transition-colors`}
                  />
                  {errors.email && (
                    <p id="user-email-error" className="mt-1.5 typo-body-sm text-red-700 font-medium">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="user-secondary-contact"
                    className="block typo-body-sm font-semibold text-[#202623] mb-2"
                  >
                    Telegram или телефон (необязательно)
                  </label>
                  <input
                    id="user-secondary-contact"
                    name="secondaryContact"
                    type="text"
                    maxLength={160}
                    value={secondaryContact}
                    onChange={(e) => setSecondaryContact(e.target.value)}
                    placeholder="@username или +7 900 000-00-00"
                    className="w-full px-4 py-3 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body transition-colors"
                  />
                </div>
              </div>
              <p className="text-xs text-[#4B544F] -mt-3">
                На указанный email придёт ответ по проекту и данные для входа в личный кабинет.
              </p>

              {/* Описание задачи */}
              <div>
                <label
                  htmlFor="user-description"
                  className="block typo-body-sm font-semibold text-[#202623] mb-2"
                >
                  Описание задачи <span className="text-[#136045]">*</span>
                </label>
                <textarea
                  id="user-description"
                  name="description"
                  rows={4}
                  maxLength={3000}
                  value={description}
                  aria-required="true"
                  aria-invalid={!!errors.description}
                  aria-describedby={errors.description ? 'user-description-error' : undefined}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (errors.description) setErrors({ ...errors, description: undefined });
                  }}
                  placeholder="Что хотите автоматизировать или разработать?"
                  className={`w-full px-4 py-3 bg-[#E7EAE4] text-[#202623] border ${
                    errors.description ? 'border-red-600' : 'border-[#202623]/20'
                  } focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body transition-colors resize-y`}
                />
                {errors.description && (
                  <p id="user-description-error" className="mt-1.5 typo-body-sm text-red-700 font-medium">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Согласие */}
              <div className="pt-1">
                <label className="flex items-start gap-3 cursor-pointer py-1.5 min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={consent}
                    aria-invalid={!!errors.consent}
                    aria-describedby={errors.consent ? 'consent-error' : undefined}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      if (errors.consent) setErrors({ ...errors, consent: undefined });
                    }}
                    className="mt-1 w-4 h-4 shrink-0 accent-[#197A59] border-[#202623]/30"
                  />
                  <span className="typo-body-sm text-[#4B544F] leading-relaxed">
                    Даю согласие на обработку персональных данных в соответствии с{' '}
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
                {errors.consent && (
                  <p id="consent-error" className="mt-1.5 typo-body-sm text-red-700 font-medium">
                    {errors.consent}
                  </p>
                )}
              </div>

              {errors.server && (
                <p className="typo-body-sm text-red-700 font-medium" role="alert">
                  {errors.server}
                </p>
              )}

              {/* Кнопка отправки */}
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={submitting}
                  className="w-full justify-center"
                >
                  Отправить заявку →
                </Button>
              </div>

              {receipt && (
                <div
                  className="mt-4 p-4 sm:p-5 bg-[#E7EAE4] border border-[#136045]/45 flex items-start gap-3"
                  role="status"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#136045] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <div className="space-y-2">
                    <p className="typo-body-sm font-bold text-[#202623]">
                      Заявка <span className="font-mono tabular-nums text-[#136045]">{receipt.id}</span> отправлена
                    </p>
                    <p className="text-xs sm:typo-body-sm text-[#4B544F] leading-relaxed">
                      Направление: {receipt.direction}.{' '}
                      {receipt.accountCreated
                        ? 'Для вас автоматически создан личный кабинет (логин — указанный email).'
                        : 'Заявка добавлена в ваш личный кабинет.'}{' '}
                      {receipt.emailDelivery === 'sent'
                        ? 'Письмо с подтверждением и временным паролем отправлено на вашу почту.'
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
        </SectionContainer>
      </div>
    </div>
  );
};
