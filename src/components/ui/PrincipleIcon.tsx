import React from 'react';
import iconFocusedTools from '../../assets/images/mercury_icon_focused_tools_1796062473726.jpg';
import iconClearScreen from '../../assets/images/mercury_icon_clear_screen_1796062475420.jpg';
import iconBusinessMetrics from '../../assets/images/mercury_icon_business_metrics_1796062476274.jpg';
import iconScalableGrowth from '../../assets/images/mercury_icon_scalable_growth_1796062477258.jpg';

interface PrincipleIconProps {
  number: string;
  className?: string;
}

const PRINCIPLE_ICON_CONFIG: Record<string, { src: string; scaleClass: string }> = {
  '01': {
    src: iconFocusedTools,
    scaleClass: 'scale-[1.42] group-hover:scale-[1.48]',
  },
  '02': {
    src: iconClearScreen,
    scaleClass: 'scale-[1.34] group-hover:scale-[1.40]',
  },
  '03': {
    src: iconBusinessMetrics,
    scaleClass: 'scale-[1.12] group-hover:scale-[1.18]',
  },
  '04': {
    src: iconScalableGrowth,
    scaleClass: 'scale-[1.18] group-hover:scale-[1.24]',
  },
};

/**
 * Tactile Mercury-style architectural raster icons for the four EMETUM principles (non-SVG).
 */
export const PrincipleIcon: React.FC<PrincipleIconProps> = ({ number, className = '' }) => {
  const config = PRINCIPLE_ICON_CONFIG[number] || PRINCIPLE_ICON_CONFIG['04'];

  return (
    <span
      className={`inline-flex items-center justify-center w-14 h-14 rounded-[12px] overflow-hidden bg-[#F4F5F4] border border-[#202623]/10 shadow-[0_1px_2px_rgba(32,38,35,0.06)] transition-all duration-200 group-hover:border-[#197A59]/45 group-hover:shadow-[0_3px_10px_rgba(25,122,89,0.10)] ${className}`}
    >
      <img
        src={config.src}
        alt=""
        aria-hidden="true"
        draggable={false}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover transition-transform duration-200 ${config.scaleClass}`}
      />
    </span>
  );
};

