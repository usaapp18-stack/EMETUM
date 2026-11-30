import React from 'react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { AppLink } from '../components/ui/AppLink';
import { COMPANY_INFO } from '../config/company';
import { EmetumLogo } from '../components/brand/EmetumLogo';

interface LegalPageProps {
  onNavigate: (path: string) => void;
}

export const TermsPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      <SectionContainer paddingY="md">
        <div className="max-w-3xl flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div>
            <span className="rule-accent mb-4" aria-hidden="true" />
            <p className="text-[13px] font-medium text-[#4B544F] mb-3">
              Редакция от 2026 года
            </p>
            <h1 className="typo-h1 text-[#202623] tracking-tight">
              Условия использования
            </h1>
            <p className="typo-subtitle text-[#4B544F] mt-4">
              Правила использования сайта и программных сервисов компании EMETUM.
            </p>
          </div>
          <EmetumLogo
            variant="vertical-mono-dark"
            size="sm"
            className="opacity-85 shrink-0 sm:mt-2"
          />
        </div>
      </SectionContainer>

      <SectionContainer paddingY="lg">
        <div className="max-w-3xl space-y-10 typo-body text-[#4B544F] leading-relaxed">
          <section className="space-y-3 border-t border-[#202623]/12 pt-6">
            <h2 className="typo-h3 text-[#202623]">
              1. Назначение сайта
            </h2>
            <p>
              Веб-сайт знакомит посетителей с программными продуктами EMETUM, возможностями индивидуальной разработки и способами связи с командой. Интерактивные примеры экранов на страницах продуктов носят демонстрационный характер.
            </p>
          </section>

          <section className="space-y-3 border-t border-[#202623]/12 pt-6">
            <h2 className="typo-h3 text-[#202623]">
              2. Интеллектуальная собственность
            </h2>
            <p>
              Фирменное наименование EMETUM, графический знак, программный код, структура интерфейсов и материалы сайта защищены законодательством об интеллектуальной собственности и не подлежат копированию без согласия правообладателя.
            </p>
          </section>

          <section className="space-y-3 border-t border-[#202623]/12 pt-6">
            <h2 className="typo-h3 text-[#202623]">
              3. Подключение продуктов и разработка
            </h2>
            <p>
              Доступ к рабочим версиям сервисов (KSELIPRO SYSTEM, PVZ Checkin Web, CarpetLAB, SKLADIN) и разработка индивидуальных решений предоставляются на основании отдельных договоров или пользовательских соглашений с клиентами.
            </p>
          </section>

          <section className="space-y-3 border-t border-[#202623]/12 pt-6">
            <h2 className="typo-h3 text-[#202623]">
              4. Обратная связь
            </h2>
            <p>
              По организационным и юридическим вопросам можно обратиться через страницу{' '}
              <AppLink
                to="/contacts"
                onNavigate={onNavigate}
                className="text-[#202623] font-semibold underline underline-offset-2 decoration-[#197A59] hover:text-[#136045]"
              >
                «Контакты»
              </AppLink>{' '}
              или на почту{' '}
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="text-[#202623] font-semibold underline underline-offset-2 decoration-[#197A59] hover:text-[#136045]"
              >
                {COMPANY_INFO.email}
              </a>
              .
            </p>
          </section>

          <div className="pt-8 border-t border-[#202623]/14">
            <AppLink
              to="/"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#202623] hover:text-[#136045] underline underline-offset-4 decoration-[#197A59]"
            >
              ← Вернуться на главную
            </AppLink>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
};
