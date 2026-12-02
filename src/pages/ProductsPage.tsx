import React, { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { ProductCard } from '../components/ui/ProductCard';
import { Button } from '../components/ui/Button';
import { AppLink } from '../components/ui/AppLink';
import { PRODUCTS } from '../data/products';
import { ProductItem } from '../types';
import { ProductBlueprintVisual } from '../components/visuals/ProductBlueprintVisual';

interface ProductsPageProps {
  onSelectProduct: (product: ProductItem) => void;
  onNavigate: (path: string) => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  onSelectProduct,
  onNavigate,
}) => {
  const readyProducts = useMemo(() => PRODUCTS.filter((p) => !p.isCustom), []);
  const customSolution = useMemo(() => PRODUCTS.find((p) => p.isCustom), []);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return readyProducts;
    return readyProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query) ||
        product.detailText.toLowerCase().includes(query)
    );
  }, [readyProducts, searchQuery]);

  const shouldSplitFeaturedAndIndex =
    !searchQuery.trim() && readyProducts.length > 6;

  const featuredProducts = useMemo(
    () => filteredProducts.filter((p) => p.isFeatured),
    [filteredProducts]
  );
  const additionalProducts = useMemo(
    () => filteredProducts.filter((p) => !p.isFeatured),
    [filteredProducts]
  );

  const showSearch = readyProducts.length >= 6;

  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      {/* Header Section */}
      <SectionContainer paddingY="md">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <span className="rule-accent mb-4" aria-hidden="true" />
            <h1 className="typo-section-staircase">
              <span className="block">ГОТОВЫЕ</span>
              <span className="block text-[#197A59]">ПРОДУКТЫ</span>
            </h1>
            <p className="typo-subtitle text-[#4B544F] mt-4 max-w-2xl">
              Помимо готовых веб-сервисов и разработки систем под индивидуальные бизнес-процессы, команда EMETUM создаёт чат-ботов в Telegram под самые разные виды бизнеса и требования.
            </p>
          </div>

          {showSearch && (
            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-[#4B544F] absolute left-3 top-3.5 pointer-events-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск продукта или задачи..."
                aria-label="Поиск по каталогу продуктов"
                className="w-full min-h-[44px] pl-9 pr-11 py-2 text-sm bg-white border border-[#202623]/18 text-[#202623] placeholder:text-[#4B544F]/80 focus:outline-none focus:border-[#136045]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Очистить поиск"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center absolute right-0 top-0 text-[#4B544F] hover:text-[#202623] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </SectionContainer>

      {/* Product Catalog Grid */}
      <SectionContainer paddingY="sm">
        {filteredProducts.length === 0 ? (
          <div className="py-12 border-t border-[#202623]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="typo-body text-[#4B544F]">
              По выбранному запросу продукты не найдены.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSearchQuery('')}
            >
              Показать все продукты
            </Button>
          </div>
        ) : shouldSplitFeaturedAndIndex ? (
          <div className="space-y-14">
            {featuredProducts.length > 0 && (
              <div>
                <span className="text-xs font-semibold text-[#136045] block mb-6">
                  Ключевые системы
                </span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
                  {featuredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={onSelectProduct}
                    />
                  ))}
                </div>
              </div>
            )}

            {additionalProducts.length > 0 && (
              <div>
                <span className="text-xs font-semibold text-[#4B544F] block mb-6">
                  Все решения каталога ({additionalProducts.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
                  {additionalProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      compact
                      onSelect={onSelectProduct}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            className={`grid gap-7 lg:gap-8 ${
              filteredProducts.length === 4
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                : 'grid-cols-1 md:grid-cols-3'
            }`}
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                compact={filteredProducts.length > 6}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        )}
      </SectionContainer>

      {/* Telegram Chatbots Direction Block */}
      <SectionContainer id="telegram-bots" paddingY="md">
        <div className="border-t border-[#202623]/14 pt-12 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 min-w-0">
            <span className="rule-accent mb-4" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#136045] block mb-2">
              Отдельное направление · Telegram
            </span>
            <h2 className="typo-h2 text-[#202623] tracking-tight text-balance">
              Чат-боты в Telegram под разные виды и требования
            </h2>
            <p className="typo-body text-[#4B544F] mt-4 leading-relaxed">
              Проектируем как компактных ботов для заявок и уведомлений, так и сложные сценарии с ролями сотрудников, базами данных, интеграциями и веб-интерфейсами внутри Telegram.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Button
                variant="dark"
                size="md"
                href="/individual-solutions"
                onNavigate={onNavigate}
              >
                Обсудить чат-бота →
              </Button>
              <AppLink
                to="/contacts"
                onNavigate={onNavigate}
                className="min-h-[44px] inline-flex items-center text-xs font-bold uppercase tracking-[0.1em] text-[#202623] hover:text-[#136045] underline underline-offset-4 decoration-[#197A59] transition-colors"
              >
                Написать напрямую
              </AppLink>
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
            <div className="border-t border-[#202623]/14 pt-4 space-y-1.5">
              <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block">
                01 · Клиентский сервис
              </span>
              <h3 className="text-base font-bold text-[#202623]">
                Заявки, каталоги и запись
              </h3>
              <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                Подбор услуг и расчёт стоимости по шагам, онлайн-запись, ответы на частые вопросы, корзина и приём оплат.
              </p>
            </div>

            <div className="border-t border-[#202623]/14 pt-4 space-y-1.5">
              <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block">
                02 · Для команды и смен
              </span>
              <h3 className="text-base font-bold text-[#202623]">
                Контроль работы и уведомления
              </h3>
              <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                Чек-листы открытия и закрытия, отметка смен, согласование счетов, оперативные оповещения и сводки руководителю.
              </p>
            </div>

            <div className="border-t border-[#202623]/14 pt-4 space-y-1.5">
              <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block">
                03 · Интеграция с учётом
              </span>
              <h3 className="text-base font-bold text-[#202623]">
                Связка с 1С, CRM и складом
              </h3>
              <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                Двусторонний обмен данными с вашими таблицами, базами, маркетплейсами, платёжными шлюзами и внешними API.
              </p>
            </div>

            <div className="border-t border-[#202623]/14 pt-4 space-y-1.5">
              <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block">
                04 · Сложные сценарии
              </span>
              <h3 className="text-base font-bold text-[#202623]">
                Mini Apps и личные кабинеты
              </h3>
              <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                Полноценные веб-приложения внутри Telegram, ролевые права доступа, рассылки, парсинг и учёт под нестандартные требования.
              </p>
            </div>
          </div>
        </div>
      </SectionContainer>

      {/* Custom Solutions Distinction Block */}
      {customSolution && (
        <div className="w-full bg-gradient-to-b from-[#F3F4F1] via-[#E7EAE4] to-[#F3F4F1] mt-8">
          <SectionContainer paddingY="lg">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-4">
                <ProductBlueprintVisual
                  productId={customSolution.id}
                  variant={customSolution.blueprintVariant}
                  className="max-w-[280px] mx-auto border border-[#202623]/14"
                />
              </div>

              <div className="lg:col-span-8 space-y-4">
                <span className="text-xs font-semibold text-[#136045] block">
                  От идеи до реализации · Без шаблонных тарифов
                </span>
                <h2 className="typo-h2 text-[#202623] tracking-tight">
                  Собственная система под процессы вашей компании
                </h2>
                <p className="typo-body-lg text-[#4B544F] max-w-2xl leading-relaxed">
                  {customSolution.detailText}
                </p>

                <div className="pt-3 flex flex-wrap items-center gap-4">
                  <span className="btn-glow-cyan">
                    <Button
                      variant="primary"
                      size="md"
                      href="/individual-solutions"
                      onNavigate={onNavigate}
                    >
                      Разобрать вашу задачу →
                    </Button>
                  </span>
                </div>
              </div>
            </div>
          </SectionContainer>
        </div>
      )}
    </div>
  );
};
