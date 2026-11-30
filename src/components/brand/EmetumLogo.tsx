import React from 'react';

/**
 * Approved EMETUM geometric logo assets (exact original SVG files preserved untouched).
 */
export const APPROVED_LOGO_SRC = '/assets/aistudio/Artboard_5_465bc884.svg';

export const EMETUM_LOGO_ASSETS = {
  mark: '/assets/aistudio/Artboard_5_465bc884.svg',
  verticalColor: '/assets/aistudio/Artboard_1_bcb82833.svg',
  verticalLight: '/assets/aistudio/Artboard_3_568ba609.svg',
  verticalMonoDark: '/assets/aistudio/Artboard_4_ad1ae4fd.svg',
  bannerCard: '/assets/aistudio/Artboard_15_ea5da5e5.svg',
} as const;

export type EmetumLogoVariant =
  | 'horizontal'
  | 'mark'
  | 'vertical-color'
  | 'vertical-light'
  | 'vertical-mono-dark'
  | 'banner-card';

export const EMETUM_MARK_PATHS = {
  viewBox: '0 0 2000 2000',
};

export interface LogoCrystalColors {
  graphite?: string;
  graphiteMid?: string;
  graphiteDeep?: string;
  primary?: string;
  light?: string;
  border?: string;
  deep?: string;
  ridge?: string;
  wordmark?: string;
}

interface EmetumMarkGlyphProps {
  theme?: 'light' | 'dark';
  colors?: LogoCrystalColors;
}

/**
 * Embedded SVG glyph wrapper referencing the unmodified approved EMETUM SVG mark.
 */
export const EmetumMarkGlyph: React.FC<EmetumMarkGlyphProps> = () => {
  return (
    <image
      href={APPROVED_LOGO_SRC}
      x="-20"
      y="-27"
      width="154"
      height="154"
      preserveAspectRatio="xMidYMid meet"
    />
  );
};

interface EmetumMarkProps {
  className?: string;
  size?: number;
  theme?: 'light' | 'dark';
  colors?: LogoCrystalColors;
}

/**
 * Standalone EMETUM approved vector mark component.
 * Displays the exact unmodified SVG asset at optical scale with crisp vector rendering.
 */
export const EmetumMark: React.FC<EmetumMarkProps> = ({
  className = '',
  size = 44,
}) => {
  const frameWidth = Math.max(12, Math.round(size * 0.84));
  const imgSize = Math.round(size * 1.54);
  const shiftLeft = Math.round(size * 0.14);

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${className}`}
      style={{ width: frameWidth, height: size }}
      aria-label="Фирменный знак EMETUM"
      role="img"
    >
      <img
        src={APPROVED_LOGO_SRC}
        alt="EMETUM"
        draggable={false}
        className="block pointer-events-none select-none"
        style={{
          width: imgSize,
          height: imgSize,
          marginLeft: shiftLeft,
          maxWidth: 'none',
        }}
      />
    </span>
  );
};

interface EmetumLogoProps {
  className?: string;
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: EmetumLogoVariant;
  colors?: LogoCrystalColors;
}

const VERTICAL_LOCKUP_WIDTHS: Record<'sm' | 'md' | 'lg' | 'xl', number> = {
  sm: 96,
  md: 132,
  lg: 176,
  xl: 224,
};

const BANNER_CARD_WIDTHS: Record<'sm' | 'md' | 'lg' | 'xl', number> = {
  sm: 180,
  md: 260,
  lg: 360,
  xl: 480,
};

const MARK_ONLY_SIZES: Record<'sm' | 'md' | 'lg' | 'xl', number> = {
  sm: 28,
  md: 34,
  lg: 46,
  xl: 68,
};

/**
 * Unified EMETUM logo component.
 * Supports horizontal lockup (mark + Manrope wordmark), standalone mark,
 * and unmodified vertical / banner SVG lockups from EMETUM_LOGO_ASSETS.
 */
export const EmetumLogo: React.FC<EmetumLogoProps> = ({
  className = '',
  theme = 'light',
  size = 'md',
  variant = 'horizontal',
  colors,
}) => {
  if (variant === 'mark') {
    return (
      <EmetumMark
        size={MARK_ONLY_SIZES[size]}
        theme={theme}
        colors={colors}
        className={className}
      />
    );
  }

  if (
    variant === 'vertical-color' ||
    variant === 'vertical-light' ||
    variant === 'vertical-mono-dark'
  ) {
    const src =
      variant === 'vertical-color'
        ? EMETUM_LOGO_ASSETS.verticalColor
        : variant === 'vertical-light'
          ? EMETUM_LOGO_ASSETS.verticalLight
          : EMETUM_LOGO_ASSETS.verticalMonoDark;
    const width = VERTICAL_LOCKUP_WIDTHS[size];

    return (
      <span
        className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${className}`}
        style={{ width, aspectRatio: '1.22 / 1' }}
      >
        <img
          src={src}
          alt="EMETUM"
          draggable={false}
          className="block w-[138%] aspect-square max-w-none shrink-0 pointer-events-none select-none translate-y-[2.5%]"
        />
      </span>
    );
  }

  if (variant === 'banner-card') {
    return (
      <span
        className={`inline-block overflow-hidden shrink-0 select-none ${className}`}
        style={{ width: BANNER_CARD_WIDTHS[size], aspectRatio: '2000 / 1084' }}
      >
        <img
          src={EMETUM_LOGO_ASSETS.bannerCard}
          alt="EMETUM"
          draggable={false}
          className="block w-full h-full object-contain pointer-events-none select-none"
        />
      </span>
    );
  }

  const isDark = theme === 'dark';
  const markSize = MARK_ONLY_SIZES[size];
  const textColor = colors?.wordmark || (isDark ? '#F3F4F1' : '#212623');
  const wordmarkHeight =
    size === 'sm' ? 12 : size === 'lg' ? 18 : size === 'xl' ? 23 : 14;
  const wordmarkWidth = Math.round((wordmarkHeight * 1210) / 126);

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none whitespace-nowrap shrink-0 ${className}`}>
      <EmetumMark size={markSize} theme={theme} colors={colors} />

      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="410 1308 1210 126"
        width={wordmarkWidth}
        height={wordmarkHeight}
        aria-hidden="true"
        focusable="false"
        className="block shrink-0 pointer-events-none select-none"
      >
        <path
          fill={textColor}
          d="M534,1405.51c-28.38.45-56.78-.22-85.16.38-10,.21-11.43-4.08-11.62-12.61-.2-8.89,3.36-10.56,11.27-10.38,20.91.48,41.84-.18,62.74.39,9.76.26,11.9-3.94,12-12.71s-3.13-12-11.76-11.83c-20.54.33-41.09,0-61.63.17-7.1,0-12.85.42-12.76-10.17.09-9.91,4.6-10.68,12.35-10.6,27.27.25,54.54-.25,81.79.19,9.47.15,14.13-1.45,14.17-12.64,0-11.58-4.7-13.76-14.77-13.44-18.65.6-37.34.17-56,.17v-.11c-19.42,0-38.85.35-58.26-.15-9.34-.23-13.39,2.26-13.21,12.54.57,31.37.51,62.76,0,94.11-.15,9.41,3.15,12.55,12.24,12.49,39.59-.28,79.19-.44,118.78,0,11.28.13,11.27-6.23,11.65-14.35C546.19,1408,542.71,1405.37,534,1405.51Z"
        />
        <path
          fill={textColor}
          d="M976.15,1405.51c-28.37.45-56.77-.22-85.15.38-10,.21-11.43-4.08-11.62-12.61-.2-8.89,3.35-10.56,11.26-10.38,20.91.48,41.84-.18,62.74.39,9.77.26,11.9-3.94,12-12.71s-3.14-12-11.77-11.83c-20.54.33-41.08,0-61.62.17-7.11,0-12.86.42-12.76-10.17.08-9.91,4.6-10.68,12.34-10.6,27.27.25,54.54-.25,81.8.19,9.46.15,14.13-1.45,14.16-12.64,0-11.58-4.69-13.76-14.76-13.44-18.66.6-37.34.17-56,.17v-.11c-19.42,0-38.85.35-58.26-.15-9.34-.23-13.4,2.26-13.21,12.54.57,31.37.51,62.76,0,94.11-.15,9.41,3.14,12.55,12.24,12.49,39.59-.28,79.18-.44,118.77,0,11.28.13,11.27-6.23,11.66-14.35C988.35,1408,984.87,1405.37,976.15,1405.51Z"
        />
        <path
          fill={textColor}
          d="M1345.55,1311.35c-7.33,0-9.81,2.91-9.7,10.05.3,18.66.17,37.33,0,56-.11,14.55-6.37,24.39-20.65,26.33a166.28,166.28,0,0,1-44.29,0c-14.14-1.9-19.87-11-20-25.45s.13-29.12-.08-43.68c-.37-25.81,5.75-23.82-25-23.25-6.22.11-8.64,2.88-8.53,9,.2,11.19.06,22.39.06,33.59h0c0,9-.11,17.92,0,26.88.39,26.58,12.2,42.3,38.12,47.72a174.67,174.67,0,0,0,76.68-.62c24.13-5.75,37.11-23.07,37.26-47.89.1-15.31.14-30.61-.07-45.93C1369.1,1309.38,1373.79,1311.5,1345.55,1311.35Z"
        />
        <path
          fill={textColor}
          d="M1161.75,1312.29q-62.1.64-124.21,0c-11.45-.11-11,6.39-11.32,14.45-.27,8.51,2.13,12.19,11.36,11.74,14.4-.69,28.86-.18,44.82-.18,0,27.15,0,52.12,0,77.09,0,15.75,0,15.75,16.15,15.75,17.5,0,17.51,0,17.63-17.84,0-4.48,0-8.95,0-13.43v-61.65c16.07,0,30.92-.5,45.71.17,9.93.45,10.75-4.75,10.64-12.45S1172.55,1312.18,1161.75,1312.29Z"
        />
        <path
          fill={textColor}
          d="M747.3,1314.33l-52.19,55.51c-1.68-1.81-43.91-46-53.41-56a6.39,6.39,0,0,0-4.62-2H608.24a6.38,6.38,0,0,0-6.39,6.38V1425a6.39,6.39,0,0,0,6.39,6.39h20.08a6.39,6.39,0,0,0,6.38-6.39v-74.35s39.16,41.46,43.57,46.16c13,13.81,14.53,18.84,22.33,11.77l54.59-59.27.09,75.88a6.38,6.38,0,0,0,6.38,6.37h21.15a6.38,6.38,0,0,0,6.38-6.38V1318.7a6.38,6.38,0,0,0-6.38-6.38H752A6.36,6.36,0,0,0,747.3,1314.33Z"
        />
        <path
          fill={textColor}
          d="M1555,1314.33l-52.19,55.51c-1.68-1.81-43.91-46-53.41-56a6.37,6.37,0,0,0-4.62-2H1416a6.38,6.38,0,0,0-6.39,6.38V1425a6.39,6.39,0,0,0,6.39,6.39H1436a6.38,6.38,0,0,0,6.38-6.39v-74.35s39.16,41.46,43.57,46.16c13,13.81,14.53,18.84,22.33,11.77l54.59-59.27.09,75.88a6.38,6.38,0,0,0,6.38,6.37h21.15a6.37,6.37,0,0,0,6.38-6.38V1318.7a6.37,6.37,0,0,0-6.38-6.38h-30.85A6.37,6.37,0,0,0,1555,1314.33Z"
        />
      </svg>
      <span className="sr-only">EMETUM</span>
    </div>
  );
};
