import React, { useState } from 'react';
import { ArrowRight, Check, Columns3, Eye, Mail } from 'lucide-react';
import { COLOR_CONCEPT_PALETTES, ColorConceptPalette } from '../data/colorPalettes';
import { PRODUCTS, PRINCIPLES } from '../data/products';
import { ProductItem } from '../types';
import { EmetumLogo, EmetumMark } from '../components/brand/EmetumLogo';
import { HeroCrystalCanvas } from '../components/visuals/HeroCrystalCanvas';
import { PhilosophyPrismVisual } from '../components/visuals/PhilosophyPrismVisual';
import { ProductBlueprintVisual } from '../components/visuals/ProductBlueprintVisual';
import { CustomArchitectureVisual } from '../components/visuals/CustomArchitectureVisual';
import { CrystalBannerPattern } from '../components/visuals/CrystalBannerPattern';
import { PrincipleIcon } from '../components/ui/PrincipleIcon';
import { COMPANY_INFO } from '../config/company';

interface ColorConceptsPageProps {
  onNavigate: (path: string) => void;
  onOpenProduct?: (product: ProductItem) => void;
}

interface HomePreviewProps {
  palette: ColorConceptPalette;
  compactCompare?: boolean;
  onNavigate: (path: string) => void;
  onOpenProduct?: (product: ProductItem) => void;
}

const HomePalettePreview: React.FC<HomePreviewProps> = ({
  palette,
  compactCompare = false,
  onNavigate,
  onOpenProduct,
}) => {
  const readyProducts = PRODUCTS.filter((p) => !p.isCustom).slice(0, 4);
  const customSolution = PRODUCTS.find((p) => p.isCustom);

  const openProduct = (product: ProductItem) => {
    if (onOpenProduct) {
      onOpenProduct(product);
    } else if (product.slug) {
      onNavigate(product.slug);
    }
  };

  return (
    <div
      className={`w-full flex flex-col transition-colors duration-300 ${
        palette.borderless ? 'cc-borderless' : ''
      }`}
      style={{ backgroundColor: palette.bg, color: palette.heading }}
    >
      {/* Превью шапки сайта в выбранной палитре */}
      <div
        className="w-full border-b"
        style={{
          backgroundColor: palette.bg,
          borderColor: palette.borderSubtle,
        }}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14 h-[70px] flex items-center justify-between gap-6">
          <EmetumLogo
            size="md"
            theme={palette.isDark ? 'dark' : 'light'}
            colors={{ ...palette.crystal, wordmark: palette.heading }}
          />

          <div
            className="hidden lg:flex items-center gap-7 text-[13px] font-bold uppercase tracking-[0.06em]"
            style={{ color: palette.nav }}
          >
            <span className="py-1 border-b-2" style={{ borderColor: palette.accentText }}>
              Продукты
            </span>
            <span>О компании</span>
            <span>Индивидуальные решения</span>
            <span>Контакты</span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/contacts')}
            className={`btn-chamfer btn-chamfer-framed btn-chamfer-sm hidden sm:inline-flex items-center gap-2 px-4 py-2.5 text-[12px] font-bold uppercase tracking-[0.1em] cursor-pointer ${
              palette.secondaryBtnClass || ''
            }`}
            style={
              palette.secondaryBtnClass
                ? undefined
                : ({
                    '--btn-bg': palette.isDark ? palette.card : palette.dark,
                    '--btn-border': palette.accentOnDark,
                    color: palette.isDark ? palette.heading : '#F3F4F1',
                  } as React.CSSProperties)
            }
          >
            <Mail
              className="w-3.5 h-3.5 shrink-0"
              style={{ color: palette.accentOnDark }}
              strokeWidth={1.75}
            />
            <span>Обсудить задачу</span>
          </button>
        </div>
      </div>

      {/* БЛОК 1. HERO */}
      <section
        className={`relative w-full overflow-hidden flex flex-col justify-start min-[701px]:justify-center ${
          compactCompare
            ? 'min-h-[480px] lg:min-h-[540px]'
            : 'min-h-[calc(100svh-140px)]'
        }`}
        style={{ backgroundColor: palette.bg }}
      >
        {/* 3D Crystal (полный режим) или векторный кристалл в режиме 3-в-ряд */}
        <div
          className="relative w-full h-[220px] mt-2 min-[701px]:mt-0 min-[701px]:h-auto min-[701px]:absolute min-[701px]:top-0 min-[701px]:bottom-0 min-[701px]:right-[-6%] lg:right-[-2%] min-[701px]:w-[60%] lg:w-[56%] z-0 flex items-center justify-center"
          aria-hidden="true"
        >
          {compactCompare ? (
            <div className="relative flex items-center justify-center w-full h-full">
              <div
                className="absolute w-64 h-64 rounded-full blur-3xl opacity-25"
                style={{ backgroundColor: palette.crystal.primary }}
              />
              <EmetumMark
                size={220}
                theme={palette.isDark ? 'dark' : 'light'}
                colors={palette.crystal}
              />
            </div>
          ) : (
            <HeroCrystalCanvas palette={palette.crystal} />
          )}
        </div>

        {/* Левый градиент-скрим для идеального контраста */}
        <div
          className="hidden min-[701px]:block absolute inset-y-0 left-0 w-[72%] z-10 pointer-events-none"
          style={{
            background: `linear-gradient(90deg, ${palette.bg} 0%, ${palette.bg} 52%, ${palette.bg}DB 78%, ${palette.bg}00 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Контент Hero */}
        <div className="relative z-20 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14 pt-3 pb-10 min-[701px]:py-10">
          <div className="max-w-3xl">
            <h1 className="typo-display-staircase select-text" style={{ color: palette.heading }}>
              <span className="block">СЛОЖНЫЕ</span>
              <span className="block">ПРОЦЕССЫ.</span>
              <span className="block">ПОНЯТНЫЕ</span>
              <span className="block">РЕШЕНИЯ</span>
              <span className="block staircase-indent-hero">ДЛЯ</span>
              <span
                className="block staircase-indent-hero"
                style={{ color: palette.accentText }}
              >
                БИЗНЕСА
              </span>
            </h1>

            <div className="staircase-indent-hero mt-6 sm:mt-7">
              <p
                className="text-[15px] sm:text-[17px] max-w-lg leading-relaxed"
                style={{ color: palette.body }}
              >
                Проектируем и внедряем рабочие веб-сервисы и системы учёта под реальные задачи вашей компании — от идеи и логики расчётов до запуска. Бережём время команды, снижаем риск ошибок и защищаем прибыль.
              </p>

              <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-5 sm:gap-6">
                <span
                  className={
                    palette.useBtnGlow
                      ? palette.isDark
                        ? 'cc-glow-green'
                        : 'btn-glow-cyan'
                      : 'inline-flex'
                  }
                >
                  <button
                    type="button"
                    onClick={() => onNavigate('/contacts')}
                    className={`btn-chamfer btn-chamfer-framed btn-chamfer-lg min-h-[48px] py-3.5 sm:py-4 px-6 sm:px-8 text-[13px] sm:text-[14px] tracking-[0.12em] font-bold uppercase cursor-pointer ${palette.btnClass}`}
                  >
                    Обсудить вашу задачу →
                  </button>
                </span>

                {palette.secondaryBtnClass ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('/products')}
                    className={`btn-chamfer btn-chamfer-framed btn-chamfer-md min-h-[48px] py-3.5 sm:py-4 px-5 sm:px-6 text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] cursor-pointer whitespace-nowrap ${palette.secondaryBtnClass}`}
                  >
                    Смотреть готовые продукты →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('/products')}
                    className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] py-2.5 underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      color: palette.nav,
                      textDecorationColor: palette.accentText,
                    }}
                  >
                    Смотреть готовые продукты →
                  </button>
                )}
              </div>

              <p
                className="mt-7 pt-4 border-t text-xs sm:text-[13px] font-medium max-w-lg"
                style={{
                  borderColor: palette.borderSubtle,
                  color: palette.body,
                }}
              >
                От идеи до реализации · Практика в собственном бизнесе с 2006 года · Индивидуальный подход
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* БЛОК 1.5. ОПЫТ И НАДЁЖНОСТЬ */}
      <section
        className="w-full py-12 sm:py-16"
        style={{
          background: `linear-gradient(180deg, ${palette.bg} 0%, ${palette.surfaceAlt} 16%, ${palette.surfaceAlt} 100%)`,
        }}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
          <div
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b"
            style={{ borderColor: palette.borderSubtle }}
          >
            <div>
              <span
                className="block w-[22px] h-[1px] mb-3.5"
                style={{ backgroundColor: palette.accentRule }}
                aria-hidden="true"
              />
              <p
                className="text-xs font-bold uppercase tracking-[0.12em]"
                style={{ color: palette.accentText }}
              >
                От идеи до реализации — это EMETUM
              </p>
              <h2
                className="typo-h3 mt-2 tracking-tight"
                style={{ color: palette.heading }}
              >
                Компания, которой доверяют деньги, процессы и рабочие задачи
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="text-xs font-bold uppercase tracking-[0.1em] underline underline-offset-4 cursor-pointer shrink-0 self-start md:self-auto"
              style={{
                color: palette.heading,
                textDecorationColor: palette.accentText,
              }}
            >
              История и команда →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 pt-8">
            {[
              {
                tag: 'С 2006 ГОДА',
                title: 'Практика на своих деньгах',
                text: 'Почти 20 лет мы создавали расчётные и учётные программы для собственных компаний — каждое решение проверяли в живой работе.',
              },
              {
                tag: 'С 2026 ГОДА',
                title: 'Опыт открыт для партнёров',
                text: 'Группа бизнес-IT специалистов объединилась в EMETUM, чтобы переносить накопленные стандарты надёжности в другие компании.',
              },
              {
                tag: 'БЕЗ ШАБЛОНОВ',
                title: 'Индивидуальные условия',
                text: 'Никаких шаблонных тарифов и навязанных модулей: архитектура, объём функций и формат работы подбираются под вашу задачу.',
              },
              {
                tag: 'ПОЛНЫЙ ЦИКЛ',
                title: 'Ответственность до запуска',
                text: 'От разбора экономики и таблиц до готовой системы, обучения сотрудников и сопровождения после внедрения — без посредников.',
              },
            ].map((item, idx) => (
              <div
                key={item.tag}
                className={`space-y-2 ${
                  palette.borderless
                    ? 'p-5'
                    : idx > 0
                      ? 'lg:border-l lg:pl-6'
                      : ''
                }`}
                style={{
                  borderColor: palette.borderSubtle,
                  backgroundColor: palette.borderless
                    ? palette.surfaceElevated || palette.card
                    : undefined,
                }}
              >
                <span
                  className="font-mono text-xs font-semibold tracking-[0.08em] block"
                  style={{ color: palette.accentText }}
                >
                  {item.tag}
                </span>
                <h3 className="text-base font-bold" style={{ color: palette.heading }}>
                  {item.title}
                </h3>
                <p className="typo-body-sm leading-relaxed" style={{ color: palette.body }}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* В компактном режиме сравнения оставляем Hero + Опыт + Продукты + Тёмный CTA; в полном — все секции */}
      {!compactCompare && (
        <section
          className="w-full py-16 sm:py-24"
          style={{
            background: `linear-gradient(180deg, ${palette.surfaceAlt} 0%, ${palette.bg} 100%)`,
          }}
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
              <div className="lg:col-span-6">
                <h2 className="typo-section-staircase" style={{ color: palette.heading }}>
                  <span className="block">ПОДХОД</span>
                  <span
                    className="block staircase-indent-section"
                    style={{ color: palette.accentText }}
                  >
                    EMETUM
                  </span>
                </h2>

                <div className="staircase-indent-section mt-6 sm:mt-8 space-y-5">
                  <span
                    className="block w-[22px] h-[1px]"
                    style={{ backgroundColor: palette.accentRule }}
                    aria-hidden="true"
                  />

                  <p
                    className="text-[17px] sm:text-[19px] font-semibold leading-snug"
                    style={{ color: palette.heading }}
                  >
                    От идеи до реализации — с опорой на реальную экономику бизнеса.
                  </p>

                  <p className="typo-body leading-relaxed" style={{ color: palette.body }}>
                    За два десятилетия работы внутри собственных проектов мы убедились: бизнесу не нужна «программа ради галочки». Нужен надёжный инструмент, которому можно спокойно доверить деньги, учёт, контроль команды и ежедневные расчёты.
                  </p>

                  <p className="typo-body-sm leading-relaxed" style={{ color: palette.body }}>
                    В EMETUM сложная логика, проверки и математика остаются внутри системы, а ваши сотрудники видят спокойный, понятный экран и сразу получают точный результат.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div
                  className="border p-5 sm:p-7"
                  style={{
                    backgroundColor: palette.card,
                    borderColor: palette.borderSubtle,
                  }}
                >
                  <PhilosophyPrismVisual
                    palette={{
                      isDark: palette.isDark,
                      borderColor: palette.borderSubtle,
                      heading: palette.heading,
                      body: palette.body,
                      accentText: palette.accentText,
                      accentLine: palette.graphicAccent || palette.accentText,
                      accentSoft: palette.graphicAccent || palette.accentText,
                      crystal: palette.crystal,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* БЛОК 3. ГОТОВЫЕ ПРОДУКТЫ */}
      <section className="w-full py-14 sm:py-20" style={{ backgroundColor: palette.bg }}>
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div>
              <span
                className="block w-[22px] h-[1px] mb-4"
                style={{ backgroundColor: palette.accentRule }}
                aria-hidden="true"
              />
              <h2 className="typo-section-staircase" style={{ color: palette.heading }}>
                <span className="block">ГОТОВЫЕ</span>
                <span className="block" style={{ color: palette.accentText }}>
                  ПРОДУКТЫ
                </span>
              </h2>
              <p className="typo-body mt-4 max-w-2xl" style={{ color: palette.body }}>
                Помимо разработки систем под индивидуальные бизнес-процессы, мы развиваем собственные веб-сервисы. Это живые примеры решений из нашей практики.
              </p>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 ${
              palette.borderless ? 'gap-5 lg:gap-6' : 'gap-7 lg:gap-8'
            }`}
          >
            {readyProducts.map((product) => (
              <article
                key={product.id}
                className={`group relative flex flex-col justify-between text-left w-full h-full transition-colors duration-200 ${
                  palette.borderless ? 'p-5' : 'border-t pt-6 pb-2'
                }`}
                style={{
                  borderColor: palette.borderSubtle,
                  backgroundColor: palette.borderless ? palette.card : undefined,
                }}
              >
                <div className="w-full">
                  <button
                    type="button"
                    onClick={() => openProduct(product)}
                    className="block w-full mb-5 overflow-hidden border cursor-pointer"
                    style={{
                      borderColor: palette.borderSubtle,
                      backgroundColor: palette.surfaceElevated || palette.surfaceAlt,
                    }}
                  >
                    <ProductBlueprintVisual
                      productId={product.id}
                      variant={product.blueprintVariant}
                      palette={{
                        isDark: palette.isDark,
                        surface: palette.surfaceElevated || palette.surfaceAlt,
                        card: palette.borderless
                          ? palette.bg
                          : palette.isDark
                            ? '#111824'
                            : palette.card,
                        ink: palette.heading,
                        dark: palette.borderless ? palette.bg : palette.dark,
                        accent: palette.crystal.primary,
                        accentBorder: palette.accentText,
                        accentText: palette.accentText,
                      }}
                    />
                  </button>

                  <p className="text-[13px] font-semibold mb-2" style={{ color: palette.accentText }}>
                    <span>{product.category}</span>
                    {product.format && (
                      <>
                        <span className="mx-1.5 opacity-40" aria-hidden="true">·</span>
                        <span className="font-medium" style={{ color: palette.body }}>
                          {product.format}
                        </span>
                      </>
                    )}
                  </p>

                  <h3 className="typo-h4 font-bold tracking-tight" style={{ color: palette.heading }}>
                    <button
                      type="button"
                      onClick={() => openProduct(product)}
                      className="text-left cursor-pointer hover:underline"
                    >
                      {product.name}
                    </button>
                  </h3>

                  <p className="typo-body-sm mt-2.5 leading-relaxed" style={{ color: palette.body }}>
                    {product.shortDescription}
                  </p>

                  {!compactCompare && product.impact && (
                    <p
                      className="text-[13px] font-medium mt-3 leading-relaxed"
                      style={{ color: palette.nav }}
                    >
                      {product.impact}
                    </p>
                  )}
                </div>

                <div
                  className="w-full pt-4 mt-6 border-t flex items-center justify-between"
                  style={{ borderColor: palette.borderSubtle }}
                >
                  <button
                    type="button"
                    onClick={() => openProduct(product)}
                    className="font-bold uppercase tracking-[0.06em] text-[12px] inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ color: palette.heading }}
                  >
                    <span>{product.actionText}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      style={{ color: palette.accentText }}
                      strokeWidth={2}
                    />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* БЛОК 4. ПРИНЦИПЫ */}
      {!compactCompare && (
        <section
          className="w-full py-16 sm:py-24"
          style={{
            background: `linear-gradient(180deg, ${palette.bg} 0%, ${palette.surfaceAlt} 16%, ${palette.surfaceAlt} 100%)`,
          }}
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
            <div className="mb-10 sm:mb-12">
              <span
                className="block w-[22px] h-[1px] mb-4"
                style={{ backgroundColor: palette.accentRule }}
                aria-hidden="true"
              />
              <h2 className="typo-section-staircase" style={{ color: palette.heading }}>
                <span className="block">КАК МЫ ПРОЕКТИРУЕМ</span>
                <span className="block" style={{ color: palette.accentText }}>
                  СИСТЕМЫ
                </span>
              </h2>
              <p className="typo-body mt-4 max-w-xl" style={{ color: palette.body }}>
                Четыре правила, проверенных за годы работы в собственном бизнесе и перенесённых в проекты наших клиентов.
              </p>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 ${
                palette.borderless ? 'gap-5 lg:gap-6' : 'gap-8'
              }`}
            >
              {PRINCIPLES.map((principle) => (
                <div
                  key={principle.number}
                  className={`flex flex-col ${
                    palette.borderless ? 'p-6' : 'border-t pt-6 pb-2'
                  }`}
                  style={{
                    borderColor: palette.borderSubtle,
                    backgroundColor: palette.borderless
                      ? palette.surfaceElevated || palette.card
                      : undefined,
                  }}
                >
                  <div className="flex items-center justify-between mb-5">
                    {palette.graphicAccent ? (
                      <span
                        className="inline-flex items-center justify-center w-9 h-9"
                        style={{
                          backgroundColor: palette.dark,
                          color: palette.graphicAccent,
                        }}
                      >
                        <PrincipleIcon number={principle.number} className="!text-current" />
                      </span>
                    ) : (
                      <span style={{ color: palette.accentText }}>
                        <PrincipleIcon number={principle.number} className="!text-current" />
                      </span>
                    )}
                    <span
                      className="typo-mono-body font-semibold text-xs tabular-nums"
                      style={{ color: palette.accentText }}
                    >
                      {principle.number}.
                    </span>
                  </div>
                  <h3
                    className="typo-h4 mb-2.5 font-bold tracking-tight"
                    style={{ color: palette.heading }}
                  >
                    {principle.title}
                  </h3>
                  <p className="typo-body-sm leading-relaxed" style={{ color: palette.body }}>
                    {principle.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* БЛОК 5. ТЁМНЫЙ БЛОК ИНДИВИДУАЛЬНЫХ РЕШЕНИЙ */}
      <section
        className="w-full py-14 sm:py-20"
        style={{
          background: compactCompare
            ? palette.bg
            : `linear-gradient(180deg, ${palette.surfaceAlt} 0%, ${palette.bg} 100%)`,
        }}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
          <div
            className="overflow-hidden border border-t-2"
            style={{
              backgroundColor: palette.isDark ? palette.surfaceAlt : palette.dark,
              color: palette.isDark ? palette.heading : palette.bg,
              borderColor: palette.isDark ? palette.borderSubtle : palette.darkDeep,
              borderTopColor: palette.accentOnDark,
            }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 relative overflow-hidden p-7 sm:p-11 lg:p-14 flex flex-col justify-between">
                <CrystalBannerPattern
                  variant="split"
                  accentPrimary={palette.crystal.primary}
                  accentLight={palette.accentOnDark}
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span
                      className="text-[11px] font-bold uppercase tracking-[0.14em] block"
                      style={{ color: palette.darkTextAccent || palette.accentOnDark }}
                    >
                      От идеи до реализации
                    </span>
                    <EmetumLogo
                      variant="vertical-light"
                      size="sm"
                      className="opacity-85 shrink-0"
                    />
                  </div>
                  <h2
                    className="typo-h2 tracking-tight text-balance uppercase font-extrabold"
                    style={{ color: palette.isDark ? palette.heading : palette.bg }}
                  >
                    Собственная система под задачи вашей компании
                  </h2>
                  <p
                    className="typo-body mt-4 leading-relaxed opacity-85"
                    style={{ color: palette.isDark ? palette.body : palette.bg }}
                  >
                    {customSolution?.detailText}
                  </p>
                  <p
                    className="typo-body-sm mt-3 font-medium"
                    style={{ color: palette.darkTextAccent || palette.accentOnDark }}
                  >
                    Индивидуальные условия и архитектура без шаблонных тарифов.
                  </p>
                </div>

                <div
                  className="relative z-10 mt-8 pt-6 border-t flex flex-wrap items-center gap-6"
                  style={{
                    borderColor: palette.isDark ? palette.borderSubtle : `${palette.bg}20`,
                  }}
                >
                  <span
                    className={
                      palette.useBtnGlow
                        ? palette.isDark
                          ? 'cc-glow-green'
                          : 'btn-glow-cyan'
                        : 'inline-flex'
                    }
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate('/individual-solutions')}
                      className={`btn-chamfer btn-chamfer-framed btn-chamfer-lg min-h-[48px] py-3.5 sm:py-4 px-6 sm:px-8 text-[13px] sm:text-[14px] tracking-[0.12em] font-bold uppercase cursor-pointer ${palette.btnClass}`}
                    >
                      Разобрать вашу задачу →
                    </button>
                  </span>
                  {palette.secondaryBtnClass ? (
                    <button
                      type="button"
                      onClick={() => onNavigate('/contacts')}
                      className={`btn-chamfer btn-chamfer-framed btn-chamfer-md min-h-[48px] py-3.5 sm:py-4 px-5 sm:px-6 text-xs font-bold uppercase tracking-[0.1em] cursor-pointer ${palette.secondaryBtnClass}`}
                    >
                      Прямые контакты
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate('/contacts')}
                      className="text-xs font-bold uppercase tracking-[0.1em] py-2.5 underline underline-offset-4 cursor-pointer opacity-85"
                      style={{
                        color: palette.isDark ? palette.heading : palette.bg,
                        textDecorationColor: palette.accentOnDark,
                      }}
                    >
                      Прямые контакты
                    </button>
                  )}
                </div>
              </div>

              <div
                className="lg:col-span-6 min-h-[300px] lg:min-h-[360px] relative border-t lg:border-t-0 lg:border-l"
                style={{
                  borderColor: palette.isDark ? palette.borderSubtle : `${palette.bg}1A`,
                }}
              >
                <CustomArchitectureVisual
                  theme="dark"
                  palette={{
                    darkBg: palette.surfaceElevated || palette.darkDeep,
                    darkSurface: palette.isDark ? palette.card : palette.dark,
                    darkText: palette.isDark ? palette.heading : palette.bg,
                    accent: palette.crystal.primary,
                    accentLight: palette.accentOnDark,
                    accentBorder: palette.crystal.border,
                    heading: palette.heading,
                    body: palette.body,
                    accentText: palette.accentText,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Превью нижнего блока (футер в этой палитре) */}
      {!compactCompare && (
        <div
          className="w-full border-t py-10"
          style={{
            backgroundColor: palette.bg,
            borderColor: palette.borderSubtle,
          }}
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <EmetumLogo
                size="sm"
                theme={palette.isDark ? 'dark' : 'light'}
                colors={{ ...palette.crystal, wordmark: palette.heading }}
              />
              <span className="text-xs" style={{ color: palette.body }}>
                {COMPANY_INFO.email} · {COMPANY_INFO.telegramHandle}
              </span>
            </div>
            <span className="text-xs font-medium" style={{ color: palette.body }}>
              {COMPANY_INFO.tagline}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export const ColorConceptsPage: React.FC<ColorConceptsPageProps> = ({
  onNavigate,
  onOpenProduct,
}) => {
  const [activeId, setActiveId] = useState<ColorConceptPalette['id']>('v4');
  const [viewMode, setViewMode] = useState<'single' | 'compare'>('single');

  const activePalette =
    COLOR_CONCEPT_PALETTES.find((p) => p.id === activeId) || COLOR_CONCEPT_PALETTES[0];

  const conceptVariants = COLOR_CONCEPT_PALETTES.filter((p) => p.id !== 'current');

  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      {/* Закреплённая панель переключения цветовых схем */}
      <div className="sticky top-[72px] sm:top-[78px] z-40 bg-white/95 backdrop-blur-md border-y border-[#202623]/14 shadow-[0_8px_24px_rgba(32,38,35,0.06)]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14 py-4 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#136045]">
                  Лаборатория палитр EMETUM
                </span>
                <span className="text-xs text-[#4B544F]">
                  · Основной сайт в палитре Вариант 4 (Графит и изумруд)
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-[#202623] tracking-tight mt-0.5">
                Сравнение цветовых политик главной страницы
              </h1>
            </div>

            {/* Переключатель режима: по одному в полный рост или лента из всех вариантов */}
            <div className="inline-flex items-center p-1 bg-[#F3F4F1] border border-[#202623]/14 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors ${
                  viewMode === 'single'
                    ? 'bg-[#202623] text-[#F3F4F1]'
                    : 'text-[#2C3430] hover:text-[#202623]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Полная главная (1 вариант)</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('compare')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors ${
                  viewMode === 'compare'
                    ? 'bg-[#202623] text-[#F3F4F1]'
                    : 'text-[#2C3430] hover:text-[#202623]'
                }`}
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span>Все варианты лентой</span>
              </button>
            </div>
          </div>

          {/* Табы выбора палитры (в режиме одиночного просмотра) */}
          {viewMode === 'single' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                {COLOR_CONCEPT_PALETTES.map((p) => {
                  const isActive = p.id === activeId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActiveId(p.id)}
                      className={`text-left px-3.5 py-2.5 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isActive
                          ? 'bg-[#202623] text-[#F3F4F1] border-[#202623]'
                          : 'bg-[#E7EAE4] text-[#202623] border-[#202623]/14 hover:border-[#136045]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{p.shortTitle}</div>
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <span
                            className="w-3.5 h-3.5 border border-black/15 shrink-0"
                            style={{ backgroundColor: p.bg }}
                          />
                          <span
                            className="w-3.5 h-3.5 border border-black/15 shrink-0"
                            style={{ backgroundColor: p.surfaceAlt }}
                          />
                          <span
                            className="w-3.5 h-3.5 border border-black/15 shrink-0"
                            style={{ backgroundColor: p.accentFill }}
                          />
                          <span
                            className="w-3.5 h-3.5 border border-black/15 shrink-0"
                            style={{ backgroundColor: p.surfaceElevated || p.dark }}
                          />
                          {p.recommendation && (
                            <span
                              className="text-[10px] font-semibold uppercase tracking-wider ml-1"
                              style={{
                                color: isActive
                                  ? p.darkTextAccent || p.accentOnDark
                                  : p.accentText,
                              }}
                            >
                              {p.recommendation}
                            </span>
                          )}
                        </div>
                      </div>
                      {isActive && (
                        <Check className="w-4 h-4 text-[#54CFA3] shrink-0" strokeWidth={2.5} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Сводка активной палитры */}
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-2 border-t border-[#202623]/10">
                <div className="max-w-3xl">
                  <p className="text-xs sm:text-[13px] text-[#2C3430] leading-relaxed">
                    <strong className="text-[#202623]">{activePalette.title}:</strong>{' '}
                    {activePalette.subtitle}
                  </p>
                  <p
                    className="font-mono text-[11px] font-semibold mt-1"
                    style={{ color: activePalette.id === 'current' ? '#991B1B' : activePalette.accentText }}
                  >
                    {activePalette.wcagSummary}
                  </p>
                </div>

                {/* Плитки свотчей */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {activePalette.swatches.map((sw) => (
                    <div
                      key={sw.label}
                      className="flex items-center gap-1.5 px-2 py-1 bg-[#E7EAE4] border border-[#202623]/12"
                    >
                      <span
                        className="w-3.5 h-3.5 border border-black/15 shrink-0"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span className="font-mono text-[11px] font-semibold text-[#202623]">
                        {sw.hex}
                      </span>
                      <span className="text-[10px] text-[#4B544F]">{sw.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Область просмотра */}
      {viewMode === 'single' ? (
        <HomePalettePreview
          palette={activePalette}
          onNavigate={onNavigate}
          onOpenProduct={onOpenProduct}
        />
      ) : (
        <div className="flex flex-col divide-y-8 divide-[#202623]">
          {conceptVariants.map((variant) => (
            <div key={variant.id} className="w-full">
              {/* Заголовочная лента каждого варианта */}
              <div className="bg-[#202623] text-[#F3F4F1] py-5">
                <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#54CFA3]">
                        {variant.shortTitle}
                      </span>
                      {variant.recommendation && (
                        <span className="px-2 py-0.5 bg-[#54CFA3]/15 text-[#54CFA3] text-[11px] font-semibold">
                          {variant.recommendation}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#F3F4F1]/80 mt-1 max-w-2xl">
                      {variant.subtitle}
                    </p>
                    <p className="font-mono text-[11px] text-[#54CFA3] mt-1">
                      {variant.wcagSummary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {variant.swatches.slice(0, 6).map((sw) => (
                      <div
                        key={sw.label}
                        className="flex items-center gap-1.5 px-2 py-1 bg-white/10 border border-white/15"
                      >
                        <span
                          className="w-3 h-3 border border-white/25 shrink-0"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <span className="font-mono text-[11px]">{sw.hex}</span>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(variant.id);
                        setViewMode('single');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="ml-1 px-3 py-1.5 bg-[#54CFA3] text-[#151A17] text-xs font-bold uppercase tracking-wider cursor-pointer hover:opacity-90"
                    >
                      Открыть целиком ↑
                    </button>
                  </div>
                </div>
              </div>

              <HomePalettePreview
                palette={variant}
                compactCompare
                onNavigate={onNavigate}
                onOpenProduct={onOpenProduct}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
