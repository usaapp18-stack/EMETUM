import React, { useState } from 'react';

export interface VisualPaletteOverride {
  isDark?: boolean;
  borderColor?: string;
  heading?: string;
  body?: string;
  accentText?: string;
  accentLine?: string;
  accentSoft?: string;
  crystal?: {
    graphite?: string;
    graphiteMid?: string;
    graphiteDeep?: string;
    primary?: string;
    light?: string;
    border?: string;
    deep?: string;
    ridge?: string;
  };
}

interface ComparisonLayer {
  index: string;
  stage: string;
  manualTitle: string;
  manualDetail: string;
  systemTitle: string;
  systemDetail: string;
}

const LAYERS: ComparisonLayer[] = [
  {
    index: '01',
    stage: 'Ввод данных',
    manualTitle: 'Разрозненные файлы',
    manualDetail: 'Перенос между таблицами вручную, дубли и разные версии файлов.',
    systemTitle: 'Единое окно ввода',
    systemDetail: 'Поля, форматы и ограничения проверяются системой сразу при заполнении.',
  },
  {
    index: '02',
    stage: 'Логика и формулы',
    manualTitle: 'Хрупкие ячейки Excel',
    manualDetail: 'Риск случайно сбить формулу или применить устаревшую ставку.',
    systemTitle: 'Зафиксированное ядро',
    systemDetail: 'Расчёты маржи, ФОТ, остатков и допусков защищены от ручных ошибок.',
  },
  {
    index: '03',
    stage: 'Итог для работы',
    manualTitle: 'Сверка в конце недели',
    manualDetail: 'Поиск расхождений вручную и долгое обучение новых сотрудников.',
    systemTitle: 'Спокойный рабочий экран',
    systemDetail: 'Точный итог в реальном времени, разграничение прав и выгрузка в 1 клик.',
  },
];

/**
 * Swiss Editorial Architectural Comparison Table:
 * Clean, zero-cliché presentation of "До (вручную)" vs "С EMETUM".
 */
export const PhilosophyPrismVisual: React.FC<{ palette?: VisualPaletteOverride }> = ({
  palette,
}) => {
  const [calibrated, setCalibrated] = useState(true);

  const isDark = Boolean(palette?.isDark);
  const cHeading = palette?.heading || '#202623';
  const cBody = palette?.body || '#4B544F';
  const cAccentText = palette?.accentText || '#136045';
  const cAccentLine = palette?.accentLine || '#197A59';
  const cBorder = palette?.borderColor || 'rgba(32, 38, 35, 0.14)';
  const cRowSurface = isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(231, 234, 228, 0.55)';

  return (
    <div className="w-full select-none">
      {/* Header & Clean Mode Switcher */}
      <div
        className="pb-4 border-b flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: cBorder }}
      >
        <div>
          <span
            className="block text-[10px] font-mono uppercase tracking-[0.14em] mb-1"
            style={{ color: calibrated ? cAccentText : cBody }}
          >
            {calibrated ? 'Архитектура EMETUM' : 'Типовой ручной учёт'}
          </span>
          <h3 className="text-[15px] font-bold tracking-tight" style={{ color: cHeading }}>
            Как устроена работа внутри программы
          </h3>
        </div>

        <div
          className="inline-flex border p-0.5"
          style={{
            borderColor: cBorder,
            backgroundColor: cRowSurface,
          }}
        >
          <button
            type="button"
            onClick={() => setCalibrated(false)}
            className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: !calibrated ? cHeading : 'transparent',
              color: !calibrated ? (isDark ? '#121415' : '#F3F4F1') : cBody,
            }}
          >
            До (вручную)
          </button>
          <button
            type="button"
            onClick={() => setCalibrated(true)}
            className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: calibrated ? cAccentLine : 'transparent',
              color: calibrated ? '#FFFFFF' : cBody,
            }}
          >
            С EMETUM
          </button>
        </div>
      </div>

      {/* 3-Layer Swiss Architectural Specification */}
      <div className="divide-y" style={{ borderColor: cBorder }}>
        {LAYERS.map((layer) => (
          <div
            key={layer.index}
            className="py-4 grid grid-cols-12 gap-3 sm:gap-4 items-start transition-opacity duration-200"
            style={{ borderColor: cBorder }}
          >
            <div className="col-span-2 sm:col-span-1 pt-0.5">
              <span
                className="font-mono text-xs font-bold tabular-nums"
                style={{ color: calibrated ? cAccentText : cBody }}
              >
                {layer.index}
              </span>
            </div>

            <div className="col-span-10 sm:col-span-4">
              <span
                className="block text-[10px] font-mono uppercase tracking-[0.1em] mb-0.5"
                style={{ color: cBody }}
              >
                {layer.stage}
              </span>
              <p className="text-[13px] font-bold leading-snug" style={{ color: cHeading }}>
                {calibrated ? layer.systemTitle : layer.manualTitle}
              </p>
            </div>

            <div className="col-span-12 sm:col-span-7 sm:pl-2">
              <p
                className="text-[13px] leading-relaxed"
                style={{ color: cBody }}
              >
                {calibrated ? layer.systemDetail : layer.manualDetail}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Concise Bottom Summary Strip */}
      <div
        className="mt-1 pt-4 border-t grid grid-cols-2 gap-4"
        style={{ borderColor: cBorder }}
      >
        <div
          className="p-3 border"
          style={{
            borderColor: cBorder,
            backgroundColor: cRowSurface,
          }}
        >
          <span className="block text-[10px] font-mono uppercase tracking-[0.1em] mb-1" style={{ color: cBody }}>
            Контроль правил
          </span>
          <span
            className="text-[13px] font-bold"
            style={{ color: calibrated ? cAccentText : cHeading }}
          >
            {calibrated ? 'Зашит в алгоритмы' : 'Держится на сотрудниках'}
          </span>
        </div>

        <div
          className="p-3 border"
          style={{
            borderColor: cBorder,
            backgroundColor: cRowSurface,
          }}
        >
          <span className="block text-[10px] font-mono uppercase tracking-[0.1em] mb-1" style={{ color: cBody }}>
            Ввод нового человека
          </span>
          <span
            className="text-[13px] font-bold"
            style={{ color: calibrated ? cHeading : cBody }}
          >
            {calibrated ? 'За 1 рабочую смену' : 'Долгое обучение'}
          </span>
        </div>
      </div>
    </div>
  );
};

