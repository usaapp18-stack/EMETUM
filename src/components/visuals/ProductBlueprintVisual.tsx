import React, { useId } from 'react';
import { ProductBlueprintVariant } from '../../types';

export interface BlueprintPalette {
  surface?: string;
  card?: string;
  ink?: string;
  dark?: string;
  accent?: string;
  accentBorder?: string;
  accentText?: string;
  isDark?: boolean;
}

interface ProductBlueprintVisualProps {
  productId: string;
  variant?: ProductBlueprintVariant;
  className?: string;
  palette?: BlueprintPalette;
}

/**
 * Code-driven 1:1 architectural blueprint visual for EMETUM products.
 * Industrial Palette v2: supports dynamic palette overrides with exact original defaults.
 */
export const ProductBlueprintVisual: React.FC<ProductBlueprintVisualProps> = ({
  productId,
  variant,
  className = '',
  palette,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gridId = `grid-${uid}`;
  const kseliGradId = `kseli-grad-${uid}`;
  const kseliBevelId = `kseli-bevel-${uid}`;
  const pvzBgId = `pvz-bg-${uid}`;
  const pvzGlowId = `pvz-glow-${uid}`;
  const pvzLetterId = `pvz-letter-${uid}`;
  const pvzAccentId = `pvz-accent-${uid}`;
  const carpetClipId = `carpet-off-${uid}`;
  const resolvedVariant = variant || productId;

  const isDark = Boolean(palette?.isDark);
  const cSurface = palette?.surface || '#E7EAE4';
  const cCard = palette?.card || '#FFFFFF';
  const cInk = palette?.ink || '#202623';
  const cDark = palette?.dark || '#202623';
  const cAccent = palette?.accent || '#197A59';
  const cAccentBorder = palette?.accentBorder || '#136045';
  const cAccentOnDark = cAccent === '#197A59' ? '#54CFA3' : cAccent;
  const cOnAccentTint = isDark ? cInk : cDark;

  return (
    <div
      className={`relative w-full aspect-square overflow-hidden flex items-center justify-center select-none ${className}`}
      style={{ backgroundColor: cSurface }}
    >
      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <pattern id={gridId} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke={cInk} strokeOpacity={isDark ? '0.09' : '0.06'} strokeWidth="1" />
          </pattern>

          {/* KSELIPRO SYSTEM gradients (EMETUM emerald-mint palette on graphite tile) */}
          <linearGradient id={kseliGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D1FAE5" />
            <stop offset="18%" stopColor={cAccentOnDark} />
            <stop offset="72%" stopColor={cAccent} />
            <stop offset="100%" stopColor={cAccentBorder} />
          </linearGradient>
          <linearGradient id={kseliBevelId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0A1410" stopOpacity="0.28" />
          </linearGradient>

          {/* PVZ Checkin Web gradients (EMETUM graphite + emerald accent) */}
          <linearGradient id={pvzBgId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A332E" />
            <stop offset="55%" stopColor={cDark} />
            <stop offset="100%" stopColor="#121714" />
          </linearGradient>
          <radialGradient id={pvzGlowId} cx="22%" cy="18%" r="72%">
            <stop offset="0%" stopColor={cAccentOnDark} stopOpacity="0.22" />
            <stop offset="100%" stopColor={cAccentOnDark} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={pvzLetterId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E7EAE4" />
          </linearGradient>
          <linearGradient id={pvzAccentId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={cAccentOnDark} />
            <stop offset="50%" stopColor={cAccent} />
            <stop offset="100%" stopColor={cAccentBorder} />
          </linearGradient>

          {/* CarpetLAB clip */}
          <clipPath id={carpetClipId}>
            <rect x="37" y="39" width="19" height="17" />
          </clipPath>
        </defs>

        <rect width="320" height="320" fill={`url(#${gridId})`} />

        {/* Corner registration marks */}
        <path d="M16 24V16H24M296 16H304V24M16 296V304H24M296 304H304V296" stroke={cInk} strokeOpacity="0.28" strokeWidth="1.2" />

        {resolvedVariant === 'kselipro-system' && (
          <g>
            <rect x="76" y="76" width="168" height="168" rx="44" fill={`url(#${pvzBgId})`} />
            <rect x="76" y="76" width="168" height="168" rx="44" fill={`url(#${pvzGlowId})`} />
            <rect x="77.4" y="77.4" width="165.2" height="165.2" rx="42.6" fill="none" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="2.8" />
            <g transform="translate(73, 77) scale(1.4)">
              <g transform="translate(10, 10) scale(0.833)">
                <path
                  d="M 32 60 L 76 24 A 14 14 0 0 1 92 38 L 52 70 L 86 98"
                  fill="none"
                  stroke={`url(#${kseliGradId})`}
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 32 60 L 76 24 A 14 14 0 0 1 92 38 L 52 70 L 86 98"
                  fill="none"
                  stroke={`url(#${kseliBevelId})`}
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          </g>
        )}

        {resolvedVariant === 'pvz-checkin-web' && (
          <g transform="translate(70.4, 70.4) scale(2.8)">
            <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${pvzBgId})`} />
            <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${pvzGlowId})`} />
            <rect x="2.5" y="2.5" width="59" height="59" rx="15.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
            <path
              fill={`url(#${pvzLetterId})`}
              d="M15.5 17A2.5 2.5 0 0 1 18 14.5H46A2.5 2.5 0 0 1 48.5 17V46.8A2.2 2.2 0 0 1 46.3 49H44.2A2.2 2.2 0 0 1 42 46.8V22.5A1.5 1.5 0 0 0 40.5 21H23.5A1.5 1.5 0 0 0 22 22.5V46.8A2.2 2.2 0 0 1 19.8 49H17.7A2.2 2.2 0 0 1 15.5 46.8Z"
            />
            <rect x="26.5" y="38.5" width="11" height="10.5" rx="3.6" fill={`url(#${pvzAccentId})`} />
          </g>
        )}

        {resolvedVariant === 'carpetlab' && (
          <g transform="translate(76, 76) scale(2.625)">
            <rect width="64" height="64" rx="6" fill={cDark} />
            <rect x="8" y="8" width="26" height="48" fill={cAccent} />
            <rect x="11.2" y="11.2" width="19.6" height="41.6" fill="none" stroke="#FFFFFF" strokeOpacity="0.52" strokeWidth="1.2" />
            <path d="M21 25 L27 32 L21 39 L15 32 Z" fill="none" stroke="#FFFFFF" strokeOpacity="0.82" strokeWidth="1.4" />
            <rect x="37" y="8" width="19" height="28" fill="#D5DDD8" />
            <rect x="37" y="39" width="19" height="17" fill={cAccentOnDark} />
            <g clipPath={`url(#${carpetClipId})`} stroke={cDark} strokeOpacity="0.45" strokeWidth="1.6">
              <path d="M30 60 L62 28 M36 60 L68 28 M42 60 L74 28 M24 60 L56 28 M18 60 L50 28" />
            </g>
          </g>
        )}

        {resolvedVariant === 'skladin' && (
          <g transform="translate(70.4, 70.4) scale(0.35)">
            <rect
              x="16"
              y="16"
              width="480"
              height="480"
              rx="104"
              fill={cDark}
              stroke={cAccent}
              strokeOpacity="0.55"
              strokeWidth="12"
            />
            <rect x="104" y="104" width="136" height="136" rx="22" fill="#FFFFFF" />
            <rect x="272" y="104" width="136" height="136" rx="22" fill="#E7EAE4" />
            <rect x="104" y="272" width="136" height="136" rx="22" fill={cAccentOnDark} />
            <rect x="272" y="272" width="136" height="136" rx="22" fill={cAccent} />
          </g>
        )}

        {(resolvedVariant === 'analytics' || resolvedVariant === 'calculation') && (
          <g>
            {/* Universal Analytical / Calculation Schematic */}
            <rect x="52" y="72" width="216" height="156" rx="2" fill={cCard} stroke={cInk} strokeOpacity="0.28" strokeWidth="1.25" />
            <line x1="52" y1="106" x2="268" y2="106" stroke={cInk} strokeOpacity="0.12" strokeWidth="1" />
            <text x="68" y="93" fill={cInk} fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600">
              СВОДНЫЙ РАСЧЁТ
            </text>
            <rect x="68" y="124" width="84" height="36" rx="1" fill={cAccent} fillOpacity="0.18" stroke={cAccentBorder} strokeWidth="1.25" />
            <rect x="166" y="124" width="86" height="36" rx="1" fill={cDark} />
            <line x1="68" y1="184" x2="252" y2="184" stroke={cInk} strokeOpacity="0.2" strokeWidth="2" />
            <line x1="68" y1="202" x2="210" y2="202" stroke={cAccent} strokeWidth="2.5" />
          </g>
        )}

        {resolvedVariant === 'operations' && (
          <g>
            {/* Universal Operations / Control Matrix Schematic */}
            <rect x="54" y="76" width="96" height="68" rx="1" fill={cCard} stroke={cInk} strokeOpacity="0.28" strokeWidth="1.25" />
            <rect x="170" y="76" width="96" height="68" rx="1" fill={cDark} />
            <rect x="54" y="162" width="212" height="72" rx="1" fill={cCard} stroke={cAccent} strokeOpacity="0.7" strokeWidth="1.25" />
            <line x1="74" y1="190" x2="246" y2="190" stroke={cAccent} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="74" y1="210" x2="188" y2="210" stroke={cInk} strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {resolvedVariant !== 'kselipro-system' &&
          resolvedVariant !== 'pvz-checkin-web' &&
          resolvedVariant !== 'carpetlab' &&
          resolvedVariant !== 'skladin' &&
          resolvedVariant !== 'analytics' &&
          resolvedVariant !== 'calculation' &&
          resolvedVariant !== 'operations' && (
          <g>
            {/* INDIVIDUAL SOLUTIONS / DEFAULT: Modular Pipeline Architecture */}
            <rect x="44" y="88" width="76" height="44" rx="1" fill={cCard} stroke={cInk} strokeOpacity="0.3" strokeWidth="1.5" />
            <text x="61" y="114" fill={cInk} fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600">ДАННЫЕ</text>

            <line x1="120" y1="110" x2="142" y2="110" stroke={cAccentBorder} strokeWidth="1.75" />
            <polygon points="140,106 147,110 140,114" fill={cAccentBorder} />

            <rect x="148" y="82" width="128" height="56" rx="2" fill={cDark} stroke={cAccentOnDark} strokeWidth="1.25" />
            <text x="165" y="114" fill={cAccentOnDark} fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="600">РАСЧЁТНОЕ ЯДРО</text>

            <line x1="212" y1="138" x2="212" y2="178" stroke={cAccentBorder} strokeWidth="1.75" />
            <polygon points="208,176 212,183 216,176" fill={cAccentBorder} />

            <rect x="44" y="184" width="108" height="48" rx="1" fill={cAccent} fillOpacity="0.16" stroke={cAccentBorder} strokeWidth="1.5" />
            <text x="52" y="212" fill={cOnAccentTint} fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fontWeight="600">БАЗА И СЕРВИСЫ</text>

            <rect x="168" y="184" width="108" height="48" rx="1" fill={cCard} stroke={cInk} strokeOpacity="0.3" strokeWidth="1.5" />
            <text x="179" y="212" fill={cInk} fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fontWeight="600">РАБОЧИЙ ЭКРАН</text>
          </g>
        )}
      </svg>
    </div>
  );
};
