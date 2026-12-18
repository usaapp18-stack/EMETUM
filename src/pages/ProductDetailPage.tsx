import React, { lazy, Suspense } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { Button } from '../components/ui/Button';
import { AppLink } from '../components/ui/AppLink';
import { ProductBlueprintVisual } from '../components/visuals/ProductBlueprintVisual';
import { getSafeExternalUrl } from '../data/products';
import { ProductItem } from '../types';

const KseliproDashboardShowcase = lazy(() =>
  import('../components/ui/KseliproDashboardShowcase').then((m) => ({
    default: m.KseliproDashboardShowcase,
  })),
);
const PvzCheckinShowcase = lazy(() =>
  import('../components/ui/PvzCheckinShowcase').then((m) => ({
    default: m.PvzCheckinShowcase,
  })),
);
const CarpetLabShowcase = lazy(() =>
  import('../components/ui/CarpetLabShowcase').then((m) => ({
    default: m.CarpetLabShowcase,
  })),
);
const SkladinShowcase = lazy(() =>
  import('../components/ui/SkladinShowcase').then((m) => ({
    default: m.SkladinShowcase,
  })),
);

interface ProductDetailPageProps {
  product: ProductItem;
  onNavigate: (path: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  onNavigate,
}) => {
  const hasShowcase =
    product.showcaseType === 'kselipro' ||
    product.showcaseType === 'pvz-checkin' ||
    product.showcaseType === 'carpetlab' ||
    product.showcaseType === 'skladin';

  const connectPath = `/contacts?product=${encodeURIComponent(product.id)}`;
  const safeExternalUrl = getSafeExternalUrl(product.externalUrl);

  const scrollToShowcase = () => {
    const el = document.getElementById('product-showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      {/* Navigation Back */}
      <div className="bg-[#F3F4F1]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14 py-2">
          <AppLink
            to="/products"
            onNavigate={onNavigate}
            className="min-h-[44px] inline-flex items-center gap-2 text-[#2C3430] hover:text-[#136045] transition-colors text-xs font-bold uppercase tracking-[0.08em]"
          >
            <span aria-hidden="true">←</span>
            <span>Все продукты EMETUM</span>
          </AppLink>
        </div>
      </div>

      {/* 1. Название и суть продукта */}
      <SectionContainer paddingY="md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7">
            <span className="rule-accent mb-4" aria-hidden="true" />
            <p className="text-[13px] font-semibold text-[#136045] mb-4">
              <span>{product.category}</span>
              {product.format && (
                <>
                  <span className="mx-2 text-[#202623]/35" aria-hidden="true">·</span>
                  <span className="text-[#4B544F] font-medium">{product.format}</span>
                </>
              )}
            </p>

            <h1 className="typo-h1 text-[#202623] tracking-tight text-balance">
              {product.name}
            </h1>

            <p className="typo-subtitle font-medium text-[#202623] mt-5 leading-relaxed">
              {product.shortDescription}
            </p>

            <p className="typo-body-lg text-[#4B544F] mt-4 max-w-2xl leading-relaxed">
              {product.detailText}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="btn-glow-cyan">
                <Button
                  variant="primary"
                  size="lg"
                  href={connectPath}
                  onNavigate={onNavigate}
                >
                  Запросить демо и доступ →
                </Button>
              </span>
              {safeExternalUrl && (
                <Button
                  variant="secondary"
                  size="lg"
                  href={safeExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gap-2"
                >
                  <span>Перейти на сайт</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                </Button>
              )}
              {hasShowcase ? (
                safeExternalUrl ? (
                  <button
                    type="button"
                    onClick={scrollToShowcase}
                    className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.08em] text-[#202623] hover:text-[#136045] underline underline-offset-4 decoration-[#197A59] transition-colors cursor-pointer py-2"
                  >
                    Посмотреть экран в работе ↓
                  </button>
                ) : (
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={scrollToShowcase}
                  >
                    Посмотреть экран в работе
                  </Button>
                )
              ) : (
                !safeExternalUrl && (
                  <Button
                    variant="secondary"
                    size="lg"
                    href="/products"
                    onNavigate={onNavigate}
                  >
                    К списку продуктов
                  </Button>
                )
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <ProductBlueprintVisual
              productId={product.id}
              variant={product.blueprintVariant}
              className="max-w-[360px] border border-[#202623]/14"
            />
          </div>
        </div>
      </SectionContainer>

      {/* 2. Для кого и что изменится */}
      {(product.audience || product.outcome) && (
        <SectionContainer paddingY="sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {product.audience && (
              <div className="border-t border-[#202623]/18 pt-6">
                <h2 className="typo-h4 text-[#202623] mb-3 font-bold">
                  Кому подойдёт
                </h2>
                <p className="typo-body text-[#4B544F] leading-relaxed">
                  {product.audience}
                </p>
              </div>
            )}

            {product.outcome && (
              <div className="border-t border-[#202623]/18 pt-6">
                <h2 className="typo-h4 text-[#202623] mb-3 font-bold">
                  Что изменится в работе
                </h2>
                <p className="typo-body text-[#4B544F] leading-relaxed">
                  {product.outcome}
                </p>
              </div>
            )}
          </div>
        </SectionContainer>
      )}

      {/* 3. Возможности системы */}
      {product.confirmedFeatures && product.confirmedFeatures.length > 0 && (
        <SectionContainer paddingY="md">
          <div className="mb-8 sm:mb-10">
            <span className="rule-accent mb-4" aria-hidden="true" />
            <h2 className="typo-h2 text-[#202623] tracking-tight">
              Что умеет система
            </h2>
            <p className="typo-body text-[#4B544F] mt-2 max-w-xl">
              Основные инструменты для ежедневной работы команды.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {product.confirmedFeatures.map((feature, idx) => (
              <div
                key={idx}
                className="border-t border-[#202623]/18 pt-5 flex flex-col"
              >
                <p className="typo-body font-semibold text-[#202623] leading-snug">
                  {feature}
                </p>
              </div>
            ))}
          </div>
        </SectionContainer>
      )}

      {/* 4. Интерактивный пример экрана */}
      {hasShowcase && (
        <div id="product-showcase" className="w-full bg-gradient-to-b from-[#F3F4F1] via-[#E7EAE4] to-[#F3F4F1]">
          <SectionContainer paddingY="md">
            <div className="mb-8">
              <span className="text-xs font-semibold text-[#136045] mb-3 block">
                Интерактивный пример
              </span>
              <h2 className="typo-h2 text-[#202623] tracking-tight">
                Как это выглядит в работе
              </h2>
              <p className="typo-body text-[#4B544F] mt-2 max-w-xl">
                Переключайте вкладки и параметры ниже, чтобы посмотреть логику расчётов и отчётов {product.name}.
              </p>
            </div>

            <div className="max-w-4xl">
              <Suspense
                fallback={
                  <div className="min-h-[320px] border border-[#202623]/12 bg-[#FFFFFF]/70 flex items-center justify-center text-xs font-mono text-[#4B544F]">
                    Загрузка интерактивного примера…
                  </div>
                }
              >
                {product.showcaseType === 'kselipro' && <KseliproDashboardShowcase />}
                {product.showcaseType === 'pvz-checkin' && <PvzCheckinShowcase />}
                {product.showcaseType === 'carpetlab' && <CarpetLabShowcase />}
                {product.showcaseType === 'skladin' && <SkladinShowcase />}
              </Suspense>
            </div>
          </SectionContainer>
        </div>
      )}

      {/* 5. Целевой CTA: подключение именно этого продукта */}
      <SectionContainer paddingY="lg">
        <div className="overflow-hidden bg-[#181d1d] text-[#F3F4F1] border border-[#252D2D] border-t-2 border-t-[#197A59]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Левая колонка: Заголовок, суть и кнопка под текстом */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
              <div>
                <span className="block w-[22px] h-[1px] bg-[#54CFA3] mb-4" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#54CFA3] block mb-3">
                  Демонстрация и запуск
                </span>
                <h3 className="typo-h2 text-[#F3F4F1] font-extrabold tracking-tight text-balance">
                  Хотите подключить {product.name}?
                </h3>
                <p className="typo-body text-[#F3F4F1]/78 mt-4 max-w-xl leading-relaxed">
                  Проведём короткий показ на ваших цифрах, ответим на вопросы и поможем запустить систему в работе.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[#F3F4F1]/12 flex flex-wrap items-center gap-5 sm:gap-6">
                <span className="btn-glow-cyan w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    href={connectPath}
                    onNavigate={onNavigate}
                    className="w-full sm:w-auto"
                  >
                    Подключить {product.name} →
                  </Button>
                </span>
                {safeExternalUrl && (
                  <a
                    href={safeExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#54CFA3] hover:text-[#F3F4F1] py-2 underline underline-offset-4 decoration-[#54CFA3] transition-colors"
                  >
                    <span>Сайт сервиса</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </a>
                )}
                <AppLink
                  to="/products"
                  onNavigate={onNavigate}
                  className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#F3F4F1]/80 hover:text-[#54CFA3] py-2 underline underline-offset-4 decoration-[#54CFA3] transition-colors"
                >
                  Все продукты
                </AppLink>
              </div>
            </div>

            {/* Правая колонка: Схема запуска и чистая графика Artboard 7 без перекрытий */}
            <div className="lg:col-span-5 relative overflow-hidden bg-[#141818] border-t lg:border-t-0 lg:border-l border-[#F3F4F1]/10 min-h-[230px] sm:min-h-[260px] lg:min-h-0 flex flex-col justify-between">
              <div
                className="pointer-events-none absolute inset-0 flex items-end justify-end overflow-hidden select-none z-0"
                aria-hidden="true"
              >
                <img
                  src="/assets/aistudio/Artboard_7_fbdc7707.svg"
                  alt=""
                  draggable={false}
                  className="block shrink-0 h-[106%] sm:h-[112%] w-auto aspect-square max-w-none opacity-85"
                />
              </div>

              {/* Мягкая защита левого верхнего угла на узких экранах */}
              <div
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  background:
                    'radial-gradient(85% 75% at 15% 15%, rgba(20, 24, 24, 0.92) 0%, rgba(20, 24, 24, 0.65) 55%, rgba(20, 24, 24, 0) 100%)',
                }}
                aria-hidden="true"
              />

              <div className="relative z-20 p-7 sm:p-10 max-w-[250px] sm:max-w-[270px]">
                <span className="font-mono text-xs font-semibold text-[#54CFA3] block mb-4">
                  Как подключаем
                </span>
                <ol className="space-y-3 text-xs sm:text-[13px] text-[#F3F4F1]/85 leading-snug">
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-bold text-[#54CFA3] shrink-0">01</span>
                    <span>Показ на ваших примерах</span>
                  </li>
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-bold text-[#54CFA3] shrink-0">02</span>
                    <span>Настройка правил под задачу</span>
                  </li>
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-bold text-[#54CFA3] shrink-0">03</span>
                    <span>Обучение команды и запуск</span>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
};
