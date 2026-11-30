import React from 'react';
import { EmetumLogo } from '../brand/EmetumLogo';
import { AppLink } from '../ui/AppLink';
import { COMPANY_INFO } from '../../config/company';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#F3F4F1] text-[#202623] pt-16 pb-12">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 pb-12 border-b border-[#202623]/12">
          {/* Brand & Plain Description */}
          <div className="md:col-span-5 flex flex-col items-start">
            <AppLink
              to="/"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#136045] focus-visible:outline-offset-4 text-left transition-opacity hover:opacity-85 shrink-0"
              aria-label="EMETUM — На главную"
            >
              <EmetumLogo theme="light" size="md" />
            </AppLink>
            <span className="rule-accent mt-5" aria-hidden="true" />
            <p className="mt-4 typo-body-sm text-[#4B544F] max-w-sm leading-relaxed">
              Группа бизнес-IT специалистов с опытом с 2006 года. От идеи до реализации: проектируем надёжные системы учёта и веб-сервисы под задачи бизнеса.
            </p>
            <p className="mt-3 text-xs text-[#4B544F]">
              {COMPANY_INFO.legalSummary}
            </p>
            <p className="mt-1 text-xs text-[#4B544F]">
              {COMPANY_INFO.region}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 flex flex-col space-y-0.5">
            <span className="text-xs font-bold text-[#202623] mb-2">
              Разделы
            </span>
            <AppLink
              to="/products"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center text-left typo-body-sm font-medium text-[#2C3430] hover:text-[#136045] transition-colors w-fit"
            >
              Программные продукты
            </AppLink>
            <AppLink
              to="/about"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center text-left typo-body-sm font-medium text-[#2C3430] hover:text-[#136045] transition-colors w-fit"
            >
              О компании и опыте
            </AppLink>
            <AppLink
              to="/individual-solutions"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center text-left typo-body-sm font-medium text-[#2C3430] hover:text-[#136045] transition-colors w-fit"
            >
              Индивидуальные решения
            </AppLink>
            <AppLink
              to="/contacts"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center text-left typo-body-sm font-medium text-[#2C3430] hover:text-[#136045] transition-colors w-fit"
            >
              Контакты
            </AppLink>
          </div>

          {/* Direct Channels & Legal Documents */}
          <div className="md:col-span-4 flex flex-col space-y-0.5">
            <span className="text-xs font-bold text-[#202623] mb-2">
              Связь и документы
            </span>
            <a
              href={`mailto:${COMPANY_INFO.email}`}
              className="min-h-[44px] inline-flex items-center typo-body-sm font-semibold text-[#202623] hover:text-[#136045] transition-colors w-fit"
            >
              {COMPANY_INFO.email}
            </a>
            <a
              href={COMPANY_INFO.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center typo-body-sm font-medium text-[#2C3430] hover:text-[#136045] transition-colors w-fit"
            >
              Telegram: {COMPANY_INFO.telegramHandle}
            </a>
            {COMPANY_INFO.whatsappUrl && (
              <a
                href={COMPANY_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center typo-body-sm font-medium text-[#2C3430] hover:text-[#136045] transition-colors w-fit"
              >
                WhatsApp: {COMPANY_INFO.whatsappNumber} (только сообщения)
              </a>
            )}
            <span className="text-xs text-[#4B544F] pt-1 pb-3">
              {COMPANY_INFO.workingHours}
            </span>

            <div className="pt-2 border-t border-[#202623]/10 flex flex-col space-y-0.5">
              <AppLink
                to="/privacy"
                onNavigate={onNavigate}
                className="min-h-[44px] inline-flex items-center text-left text-xs text-[#4B544F] hover:text-[#202623] transition-colors w-fit"
              >
                Политика конфиденциальности
              </AppLink>
              <AppLink
                to="/terms"
                onNavigate={onNavigate}
                className="min-h-[44px] inline-flex items-center text-left text-xs text-[#4B544F] hover:text-[#202623] transition-colors w-fit"
              >
                Условия использования
              </AppLink>
            </div>
          </div>
        </div>

        {/* Quiet copyright row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[#4B544F] text-xs">
          <span>© {currentYear} EMETUM. Все права защищены.</span>
          <span>От идеи до реализации</span>
        </div>
      </div>
    </footer>
  );
};
