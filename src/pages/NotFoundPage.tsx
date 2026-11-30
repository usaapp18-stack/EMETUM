import React from 'react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { Button } from '../components/ui/Button';
import { AppLink } from '../components/ui/AppLink';

interface NotFoundPageProps {
  requestedPath: string;
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  requestedPath,
  onNavigate,
}) => {
  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      <SectionContainer paddingY="lg">
        <div className="max-w-2xl py-6 sm:py-12">
          <span className="rule-accent mb-4" aria-hidden="true" />
          <p className="font-mono text-xs font-bold text-[#136045] mb-3 tabular-nums">
            Ошибка 404
          </p>
          <h1 className="typo-h1 text-[#202623] tracking-tight">
            Страница не найдена
          </h1>
          <p className="typo-subtitle text-[#4B544F] mt-5 leading-relaxed">
            Адрес <span className="font-mono text-sm text-[#202623]">{requestedPath}</span> не найден или был перемещён. Вы можете перейти на главную или выбрать готовый продукт из каталога.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <span className="btn-glow-cyan">
              <Button variant="primary" size="lg" href="/" onNavigate={onNavigate}>
                На главную →
              </Button>
            </span>
            <AppLink
              to="/products"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#202623] hover:text-[#136045] underline underline-offset-4 decoration-[#197A59] transition-colors"
            >
              Каталог продуктов →
            </AppLink>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
};
