import React from 'react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { AppLink } from '../components/ui/AppLink';
import { COMPANY_INFO } from '../config/company';
import { EmetumLogo } from '../components/brand/EmetumLogo';

interface LegalPageProps {
  onNavigate: (path: string) => void;
}

export const PrivacyPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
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
              Политика конфиденциальности
            </h1>
            <p className="typo-subtitle text-[#4B544F] mt-4">
              Порядок сбора, обработки и защиты информации на сайте компании EMETUM.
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
              1. Общие положения
            </h2>
            <p>
              Настоящая Политика определяет порядок обработки и защиты персональных данных пользователей сайта и программных продуктов компании EMETUM (далее — «Компания»). Мы бережно относимся к конфиденциальности и применяем необходимые правовые и технические меры защиты информации.
            </p>
          </section>

          <section className="space-y-3 border-t border-[#202623]/12 pt-6">
            <h2 className="typo-h3 text-[#202623]">
              2. Какие данные мы запрашиваем
            </h2>
            <p>
              Компания получает только те сведения, которые пользователь добровольно оставляет в формах обратной связи и заявках на подключение:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[#4B544F]">
              <li>имя контактного лица;</li>
              <li>контакт для ответа (адрес электронной почты, телефон или Telegram);</li>
              <li>краткое описание задачи или выбранного продукта.</li>
            </ul>
          </section>

          <section className="space-y-3 border-t border-[#202623]/12 pt-6">
            <h2 className="typo-h3 text-[#202623]">
              3. Цели использования
            </h2>
            <p>
              Контактные данные используются строго для ответа на запрос, подготовки демо-доступа к продуктам EMETUM и оценки возможности разработки программных систем. Мы не передаём данные третьим лицам и не рассылаем рекламу без согласия.
            </p>
          </section>

          <section className="space-y-3 border-t border-[#202623]/12 pt-6">
            <h2 className="typo-h3 text-[#202623]">
              4. Вопросы по данным
            </h2>
            <p>
              По вопросам уточнения или удаления переданных сведений вы можете написать нам на{' '}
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
