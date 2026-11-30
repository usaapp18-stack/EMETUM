import React, { useId } from 'react';

interface CrystalBannerPatternProps {
  variant?: 'banner' | 'split';
  accentPrimary?: string;
  accentLight?: string;
}

export const CrystalBannerPattern: React.FC<CrystalBannerPatternProps> = ({
  variant = 'banner',
  accentPrimary = '#197A59',
  accentLight = '#54CFA3',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const mainStrokeId = `crystal-stroke-main-${uid}`;
  const secStrokeId = `crystal-stroke-sec-${uid}`;
  const facetFillId = `crystal-facet-fill-${uid}`;
  const facetFillAltId = `crystal-facet-fill-alt-${uid}`;

  if (variant === 'split') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Мягкий оптический циановый градиент на глубоком графитовом фоне */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(65% 75% at 18% 22%, ${accentPrimary}24 0%, transparent 72%)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(58% 70% at 88% 82%, ${accentLight}1C 0%, transparent 75%)`,
          }}
        />

        {/* Чёткие световые грани кристалла вдоль правого края текстовой колонки */}
        <svg
          viewBox="0 0 640 460"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
          fill="none"
        >
          <defs>
            <linearGradient
              id={mainStrokeId}
              x1="280"
              y1="460"
              x2="585"
              y2="55"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={accentPrimary} stopOpacity="0.34" />
              <stop offset="58%" stopColor={accentLight} stopOpacity="0.18" />
              <stop offset="100%" stopColor={accentPrimary} stopOpacity="0.03" />
            </linearGradient>

            <linearGradient
              id={secStrokeId}
              x1="360"
              y1="460"
              x2="640"
              y2="180"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={accentLight} stopOpacity="0.26" />
              <stop offset="65%" stopColor={accentPrimary} stopOpacity="0.12" />
              <stop offset="100%" stopColor={accentPrimary} stopOpacity="0.03" />
            </linearGradient>

            <linearGradient
              id={facetFillId}
              x1="360"
              y1="460"
              x2="640"
              y2="200"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={accentPrimary} stopOpacity="0.065" />
              <stop offset="100%" stopColor={accentPrimary} stopOpacity="0.008" />
            </linearGradient>

            <linearGradient
              id={facetFillAltId}
              x1="440"
              y1="0"
              x2="640"
              y2="150"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#E2F2EC" stopOpacity="0.045" />
              <stop offset="100%" stopColor={accentPrimary} stopOpacity="0.005" />
            </linearGradient>
          </defs>

          <polygon
            points="435,0 640,0 640,148 560,115"
            fill={`url(#${facetFillAltId})`}
          />
          <polyline
            points="435,0 560,115 640,148"
            stroke={`url(#${secStrokeId})`}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />

          <line
            x1="285"
            y1="460"
            x2="585"
            y2="52"
            stroke={`url(#${mainStrokeId})`}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />

          <polygon
            points="370,460 472,248 640,218 640,460"
            fill={`url(#${facetFillId})`}
          />
          <polyline
            points="370,460 472,248 640,218"
            stroke={`url(#${secStrokeId})`}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />

          <line
            x1="472"
            y1="248"
            x2="578"
            y2="460"
            stroke={accentLight}
            strokeOpacity="0.14"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Мягкий амбиентный градиент глубины */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(52% 95% at 14% 24%, ${accentPrimary}29 0%, transparent 72%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(46% 90% at 76% 85%, ${accentLight}1F 0%, transparent 74%)`,
        }}
      />

      <svg
        viewBox="0 0 1200 260"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        fill="none"
      >
        <defs>
          <linearGradient
            id={mainStrokeId}
            x1="620"
            y1="260"
            x2="800"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={accentPrimary} stopOpacity="0.34" />
            <stop offset="55%" stopColor={accentLight} stopOpacity="0.18" />
            <stop offset="100%" stopColor={accentPrimary} stopOpacity="0.03" />
          </linearGradient>

          <linearGradient
            id={secStrokeId}
            x1="680"
            y1="260"
            x2="985"
            y2="148"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={accentLight} stopOpacity="0.28" />
            <stop offset="62%" stopColor={accentPrimary} stopOpacity="0.14" />
            <stop offset="100%" stopColor={accentPrimary} stopOpacity="0.03" />
          </linearGradient>

          <linearGradient
            id={facetFillId}
            x1="685"
            y1="260"
            x2="965"
            y2="148"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={accentPrimary} stopOpacity="0.07" />
            <stop offset="100%" stopColor={accentPrimary} stopOpacity="0.01" />
          </linearGradient>

          <linearGradient
            id={facetFillAltId}
            x1="875"
            y1="0"
            x2="1080"
            y2="180"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#E2F2EC" stopOpacity="0.04" />
            <stop offset="100%" stopColor={accentPrimary} stopOpacity="0.005" />
          </linearGradient>
        </defs>

        <line
          x1="620"
          y1="260"
          x2="800"
          y2="34"
          stroke={`url(#${mainStrokeId})`}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />

        <polygon
          points="688,260 778,148 986,148 896,260"
          fill={`url(#${facetFillId})`}
        />
        <polyline
          points="688,260 778,148 986,148 896,260"
          stroke={`url(#${secStrokeId})`}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />

        <polygon
          points="904,0 1068,0 1120,96 998,132"
          fill={`url(#${facetFillAltId})`}
        />
        <polyline
          points="904,0 998,132 1120,96"
          stroke={accentLight}
          strokeOpacity="0.16"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
};
