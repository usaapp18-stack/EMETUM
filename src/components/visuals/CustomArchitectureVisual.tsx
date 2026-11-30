import React, { useState } from 'react';

export interface ArchVisualPalette {
  darkBg?: string;
  darkSurface?: string;
  darkText?: string;
  accent?: string;
  accentLight?: string;
  accentBorder?: string;
  heading?: string;
  body?: string;
  accentText?: string;
}

interface CustomArchitectureVisualProps {
  theme?: 'light' | 'dark';
  className?: string;
  palette?: ArchVisualPalette;
}

const LAYERS = [
  {
    id: 'ui',
    code: '04',
    title: 'Рабочий интерфейс',
    spec: 'Понятный веб-экран для ежедневной работы без лишних кнопок и перегрузки.',
    y: 44,
  },
  {
    id: 'storage',
    code: '03',
    title: 'Хранение и доступ',
    spec: 'Надёжное сохранение истории, роли сотрудников и подключение нужных сервисов при необходимости.',
    y: 96,
  },
  {
    id: 'core',
    code: '02',
    title: 'Расчёты и правила',
    spec: 'Алгоритмы, формулы, проверки и ограничения, настроенные под реальную логику вашей задачи.',
    y: 148,
  },
  {
    id: 'data',
    code: '01',
    title: 'Входные данные',
    spec: 'Ручной ввод, загрузка файлов и таблиц или получение данных из систем, с которыми вы уже работаете.',
    y: 200,
  },
] as const;

/**
 * Interactive 4-Layer Modular System Architecture Diagram.
 * Palette v2: Supports light and dark surfaces with cyan signal.
 */
export const CustomArchitectureVisual: React.FC<CustomArchitectureVisualProps> = ({
  theme = 'light',
  className = '',
  palette,
}) => {
  const [activeLayerId, setActiveLayerId] = useState<string>('core');
  const isDark = theme === 'dark';

  const cDarkBg = palette?.darkBg || '#151A17';
  const cDarkSurface = palette?.darkSurface || '#202623';
  const cDarkText = palette?.darkText || '#F3F4F1';
  const cAccent = palette?.accent || '#197A59';
  const cAccentLight = palette?.accentLight || '#54CFA3';
  const cAccentBorder = palette?.accentBorder || '#136045';
  const cHeading = palette?.heading || '#202623';
  const cBody = palette?.body || '#4B544F';
  const cAccentText = palette?.accentText || '#136045';
  const cDarkSelectedFill = cAccent === '#197A59' ? cAccentLight : cAccent;

  const activeLayer = LAYERS.find((l) => l.id === activeLayerId) || LAYERS[2];

  return (
    <div
      className={`w-full h-full flex flex-col justify-between select-none ${
        isDark ? 'p-6 sm:p-8' : 'py-2'
      } ${className}`}
      style={{
        backgroundColor: isDark ? cDarkBg : 'transparent',
        color: isDark ? cDarkText : cHeading,
      }}
    >
      {/* Top Engineering Header */}
      <div
        className="flex items-center justify-between gap-2 pb-3 border-b"
        style={{
          borderColor: isDark ? `${cAccentLight}33` : 'rgba(32,38,35,0.14)',
        }}
      >
        <span
          className="text-[13px] font-bold uppercase tracking-[0.06em]"
          style={{ color: isDark ? cAccentLight : cHeading }}
        >
          Устройство системы
        </span>
        <span
          className="font-mono text-xs font-medium tabular-nums"
          style={{ color: isDark ? `${cDarkText}B3` : cBody }}
        >
          4 уровня
        </span>
      </div>

      {/* Interactive Layered Diagram */}
      <div className="my-4">
        <svg
          viewBox="0 0 460 244"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
          role="img"
          aria-label="Интерактивная 4-уровневая схема архитектуры индивидуальных решений EMETUM"
        >
          {/* Vertical Bus Backbone */}
          <line
            x1="28"
            y1="26"
            x2="28"
            y2="210"
            stroke={cAccent}
            strokeWidth="1.75"
            strokeOpacity={isDark ? 0.65 : 0.75}
          />

          {LAYERS.map((layer) => {
            const isSelected = layer.id === activeLayerId;
            const yOffset = layer.y - 18;
            const fillColor = isSelected
              ? isDark
                ? cDarkSelectedFill
                : cDarkSurface
              : isDark
                ? cDarkSurface
                : '#FFFFFF';

            const strokeColor = isSelected
              ? cAccentBorder
              : isDark
                ? cAccentLight
                : cHeading;

            const strokeOpacity = isSelected ? 1 : isDark ? 0.28 : 0.16;

            const textColor = isSelected
              ? isDark
                ? cDarkBg
                : cDarkText
              : isDark
                ? cDarkText
                : cHeading;

            const codeColor = isSelected
              ? isDark
                ? cDarkBg
                : cAccentLight
              : isDark
                ? cAccentLight
                : cAccentText;

            return (
              <g
                key={layer.id}
                onClick={() => setActiveLayerId(layer.id)}
                onMouseEnter={() => setActiveLayerId(layer.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${layer.code}. ${layer.title}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveLayerId(layer.id);
                  }
                }}
              >
                {/* Bus Connector Tick */}
                <circle
                  cx="28"
                  cy={yOffset + 20}
                  r={isSelected ? 4.5 : 3}
                  fill={isSelected ? (isDark ? cDarkSelectedFill : cAccent) : isDark ? cDarkBg : '#F3F4F1'}
                  stroke={isDark ? cAccentLight : cAccent}
                  strokeWidth="1.75"
                />
                <line
                  x1="33"
                  y1={yOffset + 20}
                  x2="58"
                  y2={yOffset + 20}
                  stroke={strokeColor}
                  strokeOpacity={isSelected ? 0.9 : 0.35}
                  strokeWidth="1.5"
                />

                {/* Layer Bar (Crisp Architectural Plate, rx="1") */}
                <rect
                  x="58"
                  y={yOffset}
                  width="394"
                  height="40"
                  rx="1"
                  fill={fillColor}
                  fillOpacity={isSelected ? 1 : isDark ? 0.9 : 0.85}
                  stroke={strokeColor}
                  strokeOpacity={strokeOpacity}
                  strokeWidth={isSelected ? 1.5 : 1}
                  className="transition-colors duration-200"
                />

                {/* Number Code */}
                <text
                  x="76"
                  y={yOffset + 24}
                  fill={codeColor}
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="11"
                  fontWeight="600"
                >
                  {layer.code}
                </text>

                {/* Layer Title */}
                <text
                  x="110"
                  y={yOffset + 24}
                  fill={textColor}
                  fontFamily="Manrope, system-ui, sans-serif"
                  fontSize="13.5"
                  fontWeight={isSelected ? '700' : '600'}
                >
                  {layer.title}
                </text>

                {/* Load / Capacity Precision Hairline Bar */}
                <rect
                  x="392"
                  y={yOffset + 17}
                  width="42"
                  height="6"
                  rx="1"
                  fill={isSelected ? (isDark ? cDarkBg : cDarkText) : isDark ? cAccent : cHeading}
                  fillOpacity={isSelected ? 0.25 : 0.16}
                />
                <rect
                  x="392"
                  y={yOffset + 17}
                  width={layer.id === 'core' ? 42 : layer.id === 'storage' ? 32 : 24}
                  height="6"
                  rx="1"
                  fill={isSelected ? (isDark ? cDarkBg : cAccent) : cAccent}
                  fillOpacity={isSelected ? 0.95 : 0.65}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Open Hairline-Divided Spec Readout */}
      <div
        className="pt-3.5 border-t"
        style={{
          borderColor: isDark ? `${cAccentLight}33` : 'rgba(32,38,35,0.14)',
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-xs font-semibold tabular-nums"
            style={{ color: isDark ? cAccentLight : cAccentText }}
          >
            Уровень {activeLayer.code} ·
          </span>
          <span
            className="text-xs font-bold"
            style={{ color: isDark ? cDarkText : cHeading }}
          >
            {activeLayer.title}
          </span>
        </div>
        <p
          className="text-xs mt-1 leading-relaxed"
          style={{ color: isDark ? `${cDarkText}BF` : cBody }}
        >
          {activeLayer.spec}
        </p>
      </div>
    </div>
  );
};
