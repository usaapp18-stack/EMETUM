import React from 'react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { Button } from '../components/ui/Button';
import { AppLink } from '../components/ui/AppLink';
import { ProductCard } from '../components/ui/ProductCard';
import { PrincipleItem } from '../components/ui/PrincipleItem';
import { PRODUCTS, PRINCIPLES } from '../data/products';
import { ProductItem } from '../types';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onOpenProduct: (product: ProductItem) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenProduct,
}) => {
  const readyProducts = PRODUCTS.filter((p) => !p.isCustom);
  const featuredList = readyProducts.filter((p) => p.isFeatured);
  const displayedProducts = (featuredList.length > 0 ? featuredList : readyProducts).slice(0, 4);
  const extraProductsCount = Math.max(0, readyProducts.length - displayedProducts.length);
  const customSolution = PRODUCTS.find((p) => p.isCustom);

  const scrollToProducts = () => {
    const el = document.getElementById('products-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate('/products');
    }
  };

  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      {/* =========================================================================
          БЛОК 1. HERO (100svh, векторная композиция справа-снизу + левый градиент #F3F4F1 + каскадный H1)
         ========================================================================= */}
      <section className="relative w-full overflow-hidden bg-[#F3F4F1] min-h-[calc(100svh-72px)] sm:min-h-[calc(100svh-78px)] flex flex-col justify-between min-[701px]:justify-center">
        {/* Responsive Vector Illustration Stage (Bottom-right flow below text on mobile <=700px, bottom-right backdrop behind scrim on 701px+) */}
        <div
          className="order-2 min-[701px]:order-none relative w-full h-[min(calc(90vw*0.68),320px)] flex items-end justify-end overflow-hidden pointer-events-none select-none z-0 mt-2 min-[701px]:mt-0 min-[701px]:absolute min-[701px]:inset-0 min-[701px]:h-auto"
          aria-hidden="true"
        >
          <img
            src="/assets/aistudio/Artboard_7_fbdc7707.svg"
            alt=""
            draggable={false}
            className="block shrink-0 aspect-square w-[min(90vw,470px)] min-w-[260px] min-[701px]:w-[min(86vw,122svh,1120px)] min-[701px]:min-w-[540px]"
          />
        </div>

        {/* Desktop & Tablet Scrim Overlay on Left — guarantees text contrast over the graphic */}
        <div
          className="hidden min-[701px]:block absolute inset-y-0 left-0 w-[92%] md:w-[86%] lg:w-[70%] z-10 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, #F3F4F1 0%, #F3F4F1 56%, rgba(243, 244, 241, 0.92) 76%, rgba(243, 244, 241, 0) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Hero Foreground Content */}
        <div className="order-1 min-[701px]:order-none relative z-20 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14 pt-6 pb-4 min-[701px]:py-8 lg:py-10 animate-enter">
          <div className="max-w-3xl">
            {/* 6-line staircase uppercase headline */}
            <h1 className="typo-display-staircase select-text">
              <span className="block">СЛОЖНЫЕ</span>
              <span className="block">ПРОЦЕССЫ.</span>
              <span className="block">ПОНЯТНЫЕ</span>
              <span className="block">РЕШЕНИЯ</span>
              <span className="block staircase-indent-hero">ДЛЯ</span>
              <span className="block staircase-indent-hero text-[#197A59]">БИЗНЕСА</span>
            </h1>

            {/* Description & CTA aligned with indented lines on desktop */}
            <div className="staircase-indent-hero mt-6 sm:mt-7">
              <p className="text-[15px] sm:text-[17px] text-[#4B544F] max-w-lg leading-relaxed">
                Проектируем и внедряем рабочие веб-сервисы и системы учёта под логику вашей компании — от расчётов до запуска.
              </p>

              <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-5 sm:gap-6">
                <span className="btn-glow-cyan">
                  <Button
                    variant="primary"
                    size="lg"
                    href="/contacts"
                    onNavigate={onNavigate}
                  >
                    Обсудить вашу задачу →
                  </Button>
                </span>

                <button
                  type="button"
                  onClick={scrollToProducts}
                  className="min-h-[44px] inline-flex items-center text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] text-[#2C3430] hover:text-[#136045] py-2.5 underline underline-offset-4 decoration-[#197A59] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Смотреть готовые продукты →
                </button>
              </div>

              {/* Trust & Experience Anchor */}
              <p className="mt-7 pt-4 border-t border-[#202623]/12 text-xs sm:text-[13px] text-[#4B544F] font-medium max-w-lg">
                Практика в бизнесе с 2006 года · Индивидуальные условия · Полный цикл до запуска
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          БЛОК 1.5. ОПЫТ И НАДЁЖНОСТЬ (Асимметричная 5/7 сетка: тезис слева + 2x2 опоры справа)
         ========================================================================= */}
      <section className="w-full bg-gradient-to-b from-[#F3F4F1] via-[#E7EAE4] to-[#E7EAE4] py-14 sm:py-18">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <span className="rule-accent mb-3.5" aria-hidden="true" />
              <p className="text-xs font-semibold text-[#136045]">
                От идеи до реализации — это EMETUM
              </p>
              <h2 className="typo-h3 text-[#202623] mt-2 tracking-tight">
                Компания, которой доверяют деньги, процессы и рабочие задачи
              </h2>
              <div className="mt-4">
                <AppLink
                  to="/about"
                  onNavigate={onNavigate}
                  className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#202623] hover:text-[#136045] underline underline-offset-4 decoration-[#197A59] transition-colors"
                >
                  История и команда →
                </AppLink>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7 pt-1 lg:pt-0">
              <div className="border-t border-[#202623]/14 pt-4 space-y-1.5">
                <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block">
                  01 · С 2006 года
                </span>
                <h3 className="text-base font-bold text-[#202623]">
                  Практика на своих процессах
                </h3>
                <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                  Почти 20 лет создаём системы учёта и расчётов для собственных компаний.
                </p>
              </div>

              <div className="border-t border-[#202623]/14 pt-4 space-y-1.5">
                <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block">
                  02 · С 2026 года
                </span>
                <h3 className="text-base font-bold text-[#202623]">
                  Опыт открыт партнёрам
                </h3>
                <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                  Переносим проверенные стандарты точности и порядка в задачи других бизнесов.
                </p>
              </div>

              <div className="border-t border-[#202623]/14 pt-4 space-y-1.5">
                <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block">
                  03 · Без шаблонов
                </span>
                <h3 className="text-base font-bold text-[#202623]">
                  Индивидуальные условия
                </h3>
                <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                  Подбираем архитектуру, функции и формат запуска строго под масштаб компании.
                </p>
              </div>

              <div className="border-t border-[#202623]/14 pt-4 space-y-1.5">
                <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block">
                  04 · Полный цикл
                </span>
                <h3 className="text-base font-bold text-[#202623]">
                  До запуска в команде
                </h3>
                <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                  От разбора таблиц и правил до готового сервиса и обучения сотрудников за день.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          БЛОК 2. ПОДХОД EMETUM (Чистая 2-колоночная типографика на фоне #E7EAE4 -> #F3F4F1)
         ========================================================================= */}
      <section className="w-full bg-gradient-to-b from-[#E7EAE4] to-[#F3F4F1] py-16 sm:py-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* Left Column: 2-line staircase heading */}
            <div className="lg:col-span-5 min-w-0">
              <h2 className="typo-section-staircase">
                <span className="block">ПОДХОД</span>
                <span className="block staircase-indent-section text-[#197A59]">EMETUM</span>
              </h2>
            </div>

            {/* Right Column: Emerald rule + focused rationale directly on canvas */}
            <div className="lg:col-span-7 min-w-0 space-y-5 lg:pt-2">
              <span className="rule-accent" aria-hidden="true" />

              <p className="text-[18px] sm:text-[21px] font-semibold text-[#202623] leading-snug max-w-2xl">
                Сложная математика и проверки остаются внутри — команда видит спокойный рабочий экран.
              </p>

              <p className="typo-body text-[#4B544F] leading-relaxed max-w-2xl">
                Бизнесу не нужна программа «ради галочки». Мы проектируем инструменты с опорой на реальную экономику: сотрудник сразу получает точный расчёт без хрупких формул Excel и ручных сверок, а руководитель контролирует деньги и процессы.
              </p>

              <div className="pt-1">
                <AppLink
                  to="/about"
                  onNavigate={onNavigate}
                  className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#202623] hover:text-[#136045] underline underline-offset-4 decoration-[#197A59] transition-colors"
                >
                  Подробнее о подходе и опыте →
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          БЛОК 3. ГОТОВЫЕ ПРОДУКТЫ ИЗ НАШЕЙ ПРАКТИКИ
         ========================================================================= */}
      <SectionContainer id="products-section" paddingY="lg">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <span className="rule-accent mb-4" aria-hidden="true" />
            <h2 className="typo-section-staircase">
              <span className="block">ГОТОВЫЕ</span>
              <span className="block text-[#197A59]">ПРОДУКТЫ</span>
            </h2>
            <p className="typo-body text-[#4B544F] mt-4 max-w-2xl">
              Собственные веб-сервисы и чат-боты из нашей практики. Каждый инструмент работает в живых процессах и адаптируется под задачи вашей компании.
            </p>
          </div>

          <AppLink
            to="/products"
            onNavigate={onNavigate}
            className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#202623] hover:text-[#136045] underline underline-offset-4 decoration-[#197A59] transition-colors shrink-0 self-start sm:self-auto"
          >
            {extraProductsCount > 0
              ? `Все продукты (${readyProducts.length}) →`
              : 'Весь каталог →'}
          </AppLink>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-8">
          {displayedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={(p: ProductItem) => onOpenProduct(p)}
            />
          ))}
        </div>

        {/* Telegram Chatbots strip + optional catalog overflow link */}
        <div className="mt-10 pt-7 border-t border-[#202623]/12 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-3xl space-y-1.5">
            <span className="text-xs font-semibold text-[#136045] block">
              Отдельное направление · Telegram
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-[#202623] tracking-tight">
              Также разрабатываем чат-ботов в Telegram под разные виды бизнеса и требования
            </h3>
            <p className="typo-body-sm text-[#4B544F] leading-relaxed">
              От приёма заявок, онлайн-записи и клиентских каталогов до контроля смен, уведомлений команде, интеграции с 1С и CRM, оплат и Telegram Mini Apps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <AppLink
              to="/products#telegram-bots"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#202623] hover:text-[#136045] underline underline-offset-4 decoration-[#197A59] whitespace-nowrap transition-colors"
            >
              Подробнее о Telegram-ботах →
            </AppLink>
            {extraProductsCount > 0 && (
              <AppLink
                to="/products"
                onNavigate={onNavigate}
                className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#4B544F] hover:text-[#136045] whitespace-nowrap transition-colors"
              >
                Открыть весь каталог →
              </AppLink>
            )}
          </div>
        </div>
      </SectionContainer>

      {/* =========================================================================
          БЛОК 4. ПРИНЦИПЫ РАЗРАБОТКИ (Асимметричный 4/8 ритм: заголовок слева + 2x2 принципы справа)
         ========================================================================= */}
      <div className="w-full bg-gradient-to-b from-[#F3F4F1] via-[#E7EAE4] to-[#E7EAE4]">
        <SectionContainer paddingY="lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 min-w-0">
              <span className="rule-accent mb-4" aria-hidden="true" />
              <h2 className="font-extrabold uppercase leading-[1.02] tracking-[-0.015em] text-[#202623] text-[clamp(26px,2.9vw,40px)]">
                <span className="block">КАК МЫ</span>
                <span className="block">ПРОЕКТИРУЕМ</span>
                <span className="block text-[#197A59]">СИСТЕМЫ</span>
              </h2>
              <p className="typo-body text-[#4B544F] mt-4 max-w-sm">
                Четыре правила, проверенных за годы работы в собственном бизнесе и перенесённых в проекты наших клиентов.
              </p>
            </div>

            <div className="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10">
              {PRINCIPLES.map((principle) => (
                <PrincipleItem key={principle.number} principle={principle} />
              ))}
            </div>
          </div>
        </SectionContainer>
      </div>

      {/* =========================================================================
          БЛОК 5. ИНДИВИДУАЛЬНЫЕ РЕШЕНИЯ (Монолитный блок #121415: текст по ширине + крупный Artboard 7 с затемнением)
         ========================================================================= */}
      <div className="w-full bg-gradient-to-b from-[#E7EAE4] to-[#F3F4F1]">
        <SectionContainer paddingY="lg">
          <div className="relative overflow-hidden bg-[#121415] text-[#F3F4F1] border border-[#1E2224] border-t-2 border-t-[#197A59] p-7 sm:p-11 lg:p-14">
            {/* Крупная графика Artboard 7 на фоне у правого нижнего края */}
            <div
              className="pointer-events-none absolute inset-0 flex items-end justify-end overflow-hidden select-none z-0"
              aria-hidden="true"
            >
              <img
                src="/assets/aistudio/Artboard_7_fbdc7707.svg"
                alt=""
                draggable={false}
                className="block shrink-0 h-[135%] sm:h-[165%] lg:h-[185%] w-auto aspect-square max-w-none opacity-65 sm:opacity-75"
              />
            </div>

            {/* Затемнение за текстом по всей ширине блока для читаемости */}
            <div
              className="pointer-events-none absolute inset-0 z-10 sm:hidden"
              style={{
                background:
                  'linear-gradient(180deg, rgba(18, 20, 21, 0.96) 0%, rgba(18, 20, 21, 0.88) 60%, rgba(18, 20, 21, 0.76) 100%)',
              }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 z-10 hidden sm:block"
              style={{
                background:
                  'linear-gradient(90deg, rgba(18, 20, 21, 0.96) 0%, rgba(18, 20, 21, 0.88) 45%, rgba(18, 20, 21, 0.78) 75%, rgba(18, 20, 21, 0.56) 100%), linear-gradient(180deg, rgba(18, 20, 21, 0.72) 0%, rgba(18, 20, 21, 0.36) 55%, rgba(18, 20, 21, 0.24) 100%)',
              }}
              aria-hidden="true"
            />

            {/* Контент по всей ширине блока */}
            <div className="relative z-20 w-full">
              <span className="block w-[22px] h-[1px] bg-[#54CFA3] mb-4" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#54CFA3] mb-3 block">
                От идеи до реализации
              </span>
              <h2 className="typo-h2 text-[#F3F4F1] tracking-tight text-balance font-extrabold w-full">
                Собственная система под задачи вашей компании
              </h2>
              <p className="typo-body text-[#F3F4F1]/85 mt-4 w-full leading-relaxed">
                {customSolution?.detailText ||
                  'Учёт, финансы, производство, логистика, аналитика или внутренняя автоматизация — если типовые программы ограничивают ваш рост, мы спроектируем закрытую систему строго под правила вашего бизнеса.'}
              </p>
              <p className="typo-body-sm text-[#54CFA3] mt-3 font-medium w-full">
                Индивидуальные условия и архитектура без шаблонных тарифов.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <span className="btn-glow-cyan">
                  <Button
                    variant="primary"
                    size="lg"
                    href="/individual-solutions"
                    onNavigate={onNavigate}
                  >
                    Разобрать вашу задачу →
                  </Button>
                </span>
                <AppLink
                  to="/contacts"
                  onNavigate={onNavigate}
                  className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#F3F4F1]/85 hover:text-[#54CFA3] py-2.5 underline underline-offset-4 decoration-[#54CFA3] transition-colors"
                >
                  Прямые контакты
                </AppLink>
              </div>
            </div>
          </div>
        </SectionContainer>
      </div>
    </div>
  );
};
