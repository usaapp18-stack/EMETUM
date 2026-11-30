import React, { useState } from 'react';
import { LayoutDashboard, Calculator, TrendingUp, Tag, Scale } from 'lucide-react';
import { EmetumMark } from '../brand/EmetumLogo';

interface MetricItem {
  period: string;
  profit: string;
  profitDelta: string;
  margin: string;
  marginDelta: string;
  products: string;
  productsDelta: string;
  points: number[];
}

type SidebarTab = 'overview' | 'calc' | 'prices' | 'promos' | 'breakeven';

export const KseliproDashboardShowcase: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'7д' | '30д' | '90д' | '365д'>('30д');
  const [activeTab, setActiveTab] = useState<SidebarTab>('overview');
  const [targetMargin, setTargetMargin] = useState<number>(26);

  const dataMap: Record<'7д' | '30д' | '90д' | '365д', MetricItem> = {
    '7д': {
      period: '7д',
      profit: '312 000 ₽',
      profitDelta: '+6.2%',
      margin: '25.4%',
      marginDelta: '+0.8%',
      products: '342',
      productsDelta: '+4 товара',
      points: [40, 55, 48, 62, 58, 70, 78],
    },
    '30д': {
      period: '30д',
      profit: '1 248 000 ₽',
      profitDelta: '+12.4%',
      margin: '24.8%',
      marginDelta: '+2.6%',
      products: '342',
      productsDelta: '+18 товаров',
      points: [25, 30, 22, 38, 42, 35, 48, 52, 45, 58, 62, 59, 68, 72, 75],
    },
    '90д': {
      period: '90д',
      profit: '3 820 000 ₽',
      profitDelta: '+19.1%',
      margin: '26.1%',
      marginDelta: '+3.2%',
      products: '360',
      productsDelta: '+36 товаров',
      points: [20, 32, 28, 45, 50, 48, 60, 65, 58, 72, 80, 85],
    },
    '365д': {
      period: '365д',
      profit: '14 900 000 ₽',
      profitDelta: '+34.8%',
      margin: '27.3%',
      marginDelta: '+4.9%',
      products: '410',
      productsDelta: '+92 товара',
      points: [15, 25, 35, 40, 52, 58, 64, 70, 78, 85, 92, 98],
    },
  };

  const current = dataMap[selectedPeriod];

  const costPrice = 850;
  const commissionRate = 0.21;
  const logisticsFee = 128;
  const taxRate = 0.06;
  const denominator = Math.max(0.1, 1 - commissionRate - taxRate - targetMargin / 100);
  const recommendedPrice = Math.round((costPrice + logisticsFee) / denominator);
  const netProfitPerUnit = Math.round(recommendedPrice * (targetMargin / 100));

  const pointsToPath = (pts: number[], width = 360, height = 90) => {
    const step = width / (pts.length - 1);
    const coords = pts.map((val, idx) => ({
      x: idx * step,
      y: height - (val / 100) * height,
    }));

    const pathData = coords.reduce((acc, curr, idx, arr) => {
      if (idx === 0) return `M ${curr.x} ${curr.y}`;
      const prev = arr[idx - 1];
      const cx = (prev.x + curr.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }, '');

    const areaData = `${pathData} L ${width} ${height} L 0 ${height} Z`;

    return { pathData, areaData, lastPoint: coords[coords.length - 1] };
  };

  const chart = pointsToPath(current.points);

  const navItems: { id: SidebarTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Сводка',
      icon: <LayoutDashboard className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
    {
      id: 'calc',
      label: 'Расчёт цены',
      icon: <Calculator className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
    {
      id: 'prices',
      label: 'Контроль цен',
      icon: <TrendingUp className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
    {
      id: 'promos',
      label: 'Акции',
      icon: <Tag className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
    {
      id: 'breakeven',
      label: 'Безубыточность',
      icon: <Scale className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />,
    },
  ];

  return (
    <div className="w-full bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] overflow-hidden text-[#202623]">
      {/* Dashboard Top bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#E7EAE4] border-b border-[#202623]/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <EmetumMark size={20} />
          <span className="font-mono text-xs font-bold tracking-wider text-[#202623]">
            KSELIPRO SYSTEM
          </span>
        </div>

        <span className="text-xs font-mono text-[#4B544F]">
          Интерактивный пример
        </span>
      </div>

      <div className="flex flex-col sm:flex-row min-h-[360px]">
        {/* Interactive Left Side Menu */}
        <div className="w-full sm:w-48 bg-[#E7EAE4] p-3.5 sm:p-4 border-b sm:border-b-0 sm:border-r border-[#202623]/10 flex sm:flex-col justify-between gap-2 shrink-0 overflow-x-auto">
          <div className="flex sm:flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 text-left ${
                    isActive
                      ? 'bg-[#202623] text-[#F3F4F1]'
                      : 'text-[#2C3430] hover:bg-[#202623]/6 hover:text-[#202623]'
                  }`}
                >
                  <span className={isActive ? 'text-[#54CFA3]' : 'text-[#136045]'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:block pt-3 border-t border-[#202623]/10 text-[11px] text-[#4B544F] leading-snug">
            Переключайте разделы меню для просмотра сценариев расчёта
          </div>
        </div>

        {/* Dashboard Main Content */}
        <div className="flex-1 p-5 sm:p-6 bg-white flex flex-col justify-between">
          {activeTab === 'overview' && (
            <div>
              <div className="mb-5">
                <h4 className="text-base sm:text-lg font-bold text-[#202623] tracking-tight">
                  Экономика продаж
                </h4>
                <p className="text-xs text-[#4B544F]">
                  Чистая прибыль и наценка за выбранный период
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#202623]/12 border-y border-[#202623]/12 py-1 sm:py-3.5 mb-6 tabular-nums">
                <div className="py-3 sm:py-0 sm:pr-3.5">
                  <span className="text-xs font-medium text-[#4B544F] block mb-1">
                    Прибыль
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#202623] block leading-tight">
                    {current.profit}
                  </span>
                  <span className="text-xs font-bold text-[#136045] mt-1 inline-block">
                    {current.profitDelta}
                  </span>
                </div>

                <div className="py-3 sm:py-0 sm:px-3.5">
                  <span className="text-xs font-medium text-[#4B544F] block mb-1">
                    Маржа
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#202623] block leading-tight">
                    {current.margin}
                  </span>
                  <span className="text-xs font-bold text-[#136045] mt-1 inline-block">
                    {current.marginDelta}
                  </span>
                </div>

                <div className="py-3 sm:py-0 sm:pl-3.5">
                  <span className="text-xs font-medium text-[#4B544F] block mb-1">
                    Товаров
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#202623] block leading-tight">
                    {current.products}
                  </span>
                  <span className="text-xs font-bold text-[#136045] mt-1 inline-block">
                    {current.productsDelta}
                  </span>
                </div>
              </div>

              <div className="pt-1">
                <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
                  <span className="text-xs font-bold text-[#202623]">
                    Динамика прибыли
                  </span>

                  <div className="flex items-center gap-3 border-b border-[#202623]/12">
                    {(['7д', '30д', '90д', '365д'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSelectedPeriod(p)}
                        className={`pb-1 text-xs font-mono transition-colors cursor-pointer whitespace-nowrap border-b-2 -mb-px ${
                          selectedPeriod === p
                            ? 'text-[#202623] font-bold border-[#197A59]'
                            : 'text-[#4B544F] border-transparent hover:text-[#202623]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative h-28 w-full pt-2">
                  <svg
                    viewBox="0 0 360 90"
                    className="w-full h-full overflow-visible"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id="chartGradientEmerald" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#197A59" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#197A59" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    <line x1="0" y1="20" x2="360" y2="20" stroke="#202623" strokeOpacity="0.08" strokeDasharray="3 3" />
                    <line x1="0" y1="50" x2="360" y2="50" stroke="#202623" strokeOpacity="0.08" strokeDasharray="3 3" />
                    <line x1="0" y1="80" x2="360" y2="80" stroke="#202623" strokeOpacity="0.08" strokeDasharray="3 3" />

                    <path d={chart.areaData} fill="url(#chartGradientEmerald)" />

                    <path
                      d={chart.pathData}
                      fill="none"
                      stroke="#197A59"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <circle
                      cx={chart.lastPoint.x}
                      cy={chart.lastPoint.y}
                      r="4.5"
                      fill="#202623"
                      stroke="#54CFA3"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'calc' && (
            <div className="space-y-5 tabular-nums">
              <div>
                <h4 className="text-base sm:text-lg font-bold text-[#202623] tracking-tight">
                  Расчёт цены под целевую маржу
                </h4>
                <p className="text-xs text-[#4B544F]">
                  Обратный расчёт розничной цены с учётом комиссии (21%), логистики (128 ₽) и налога (6%)
                </p>
              </div>

              <div className="pt-2 pb-1 border-b border-[#202623]/12 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#2C3430]">Целевая маржинальность</span>
                  <span className="font-mono font-bold text-[#136045] text-sm">{targetMargin}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={45}
                  value={targetMargin}
                  onChange={(e) => setTargetMargin(Number(e.target.value))}
                  aria-label="Целевая маржинальность в процентах"
                  className="w-full accent-[#197A59] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#4B544F] font-mono pb-2">
                  <span>10% (мин)</span>
                  <span>25% (цель)</span>
                  <span>45% (премиум)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 divide-x divide-[#202623]/12 border-b border-[#202623]/12 py-3">
                <div className="pr-3">
                  <span className="text-xs text-[#4B544F] block mb-1">Себестоимость</span>
                  <span className="text-base font-bold text-[#202623]">{costPrice} ₽</span>
                </div>
                <div className="px-3">
                  <span className="text-xs text-[#4B544F] block mb-1">Рекомендуемая цена</span>
                  <span className="text-base font-bold text-[#202623]">
                    {recommendedPrice.toLocaleString('ru-RU')} ₽
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1 pt-3 sm:pt-0 sm:pl-3">
                  <span className="text-xs text-[#136045] font-semibold block mb-1">Чистая прибыль</span>
                  <span className="text-base font-bold text-[#136045]">
                    {netProfitPerUnit.toLocaleString('ru-RU')} ₽ / шт
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'prices' && (
            <div className="space-y-4 tabular-nums">
              <div>
                <h4 className="text-base sm:text-lg font-bold text-[#202623] tracking-tight">
                  Контроль текущих цен товаров
                </h4>
                <p className="text-xs text-[#4B544F]">
                  Автоматическая проверка снижения цены и маржи ниже заданного порога
                </p>
              </div>

              <div className="border-y border-[#202623]/14 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#E7EAE4] border-b border-[#202623]/10 text-[#4B544F]">
                    <tr>
                      <th className="py-2.5 px-3.5 font-semibold">Товар</th>
                      <th className="py-2.5 px-3.5 font-semibold">Цена</th>
                      <th className="py-2.5 px-3.5 font-semibold">Маржа</th>
                      <th className="py-2.5 px-3.5 font-semibold">Статус</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#202623]/8">
                    <tr>
                      <td className="py-2.5 px-3.5 font-medium text-[#202623]">Арт. 4012 · Термокружка</td>
                      <td className="py-2.5 px-3.5 font-mono">1 890 ₽</td>
                      <td className="py-2.5 px-3.5 font-mono font-bold text-[#136045]">26.4%</td>
                      <td className="py-2.5 px-3.5 text-[#136045] font-semibold">В норме</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3.5 font-medium text-[#202623]">Арт. 2190 · Набор ёмкостей</td>
                      <td className="py-2.5 px-3.5 font-mono">1 420 ₽</td>
                      <td className="py-2.5 px-3.5 font-mono font-bold text-amber-800">11.2%</td>
                      <td className="py-2.5 px-3.5 text-amber-800 font-semibold">Выросла логистика</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3.5 font-medium text-[#202623]">Арт. 8841 · Органайзер</td>
                      <td className="py-2.5 px-3.5 font-mono">2 340 ₽</td>
                      <td className="py-2.5 px-3.5 font-mono font-bold text-[#136045]">29.1%</td>
                      <td className="py-2.5 px-3.5 text-[#136045] font-semibold">В норме</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'promos' && (
            <div className="space-y-4 tabular-nums">
              <div>
                <h4 className="text-base sm:text-lg font-bold text-[#202623] tracking-tight">
                  Оценка участия в акции маркетплейса
                </h4>
                <p className="text-xs text-[#4B544F]">
                  Сравнение итоговой прибыли при базовой цене и со скидкой акции (-14%)
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#202623]/12 border-y border-[#202623]/12 py-4">
                <div className="pb-4 sm:pb-0 sm:pr-5 space-y-1.5">
                  <span className="text-xs font-semibold text-[#4B544F] block">Без акции (текущая цена)</span>
                  <div className="text-lg font-bold text-[#202623]">1 950 ₽ · Маржа 25.8%</div>
                  <div className="text-xs text-[#4B544F]">Чистая прибыль: 503 ₽ / заказ</div>
                </div>
                <div className="pt-4 sm:pt-0 sm:pl-5 space-y-1.5">
                  <span className="text-xs font-semibold text-[#136045] block">Вход в акцию (-14%)</span>
                  <div className="text-lg font-bold text-[#202623]">1 677 ₽ · Маржа 15.1%</div>
                  <div className="text-xs text-[#2C3430]">Для сохранения прибыли нужен рост продаж ×1.98</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'breakeven' && (
            <div className="space-y-4 tabular-nums">
              <div>
                <h4 className="text-base sm:text-lg font-bold text-[#202623] tracking-tight">
                  Точка безубыточности
                </h4>
                <p className="text-xs text-[#4B544F]">
                  Минимальная цена и количество заказов, чтобы не работать в минус с учётом всех расходов
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#202623]/12 border-y border-[#202623]/12 py-1 sm:py-4">
                <div className="py-3 sm:py-0 sm:pr-3">
                  <span className="text-xs text-[#4B544F] block mb-1">Минимальная цена</span>
                  <span className="text-lg font-bold text-[#202623]">1 395 ₽</span>
                </div>
                <div className="py-3 sm:py-0 sm:px-3">
                  <span className="text-xs text-[#4B544F] block mb-1">Порог заказов</span>
                  <span className="text-lg font-bold text-[#202623]">142 шт / мес</span>
                </div>
                <div className="py-3 sm:py-0 sm:pl-3">
                  <span className="text-xs text-[#4B544F] block mb-1">Запас прочности</span>
                  <span className="text-lg font-bold text-[#136045]">+38.4%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
