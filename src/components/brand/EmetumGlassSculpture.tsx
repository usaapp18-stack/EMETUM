import React from 'react';

interface EmetumGlassSculptureProps {
  className?: string;
  size?: number;
}

/**
 * Procedural Vector 3D Glass Sculpture of the EMETUM brand mark.
 * Handcrafted with isometric projection, layered translucent emerald/forest facets,
 * subtle glass reflections, and architectural perspective lines.
 */
export const EmetumGlassSculpture: React.FC<EmetumGlassSculptureProps> = ({
  className = '',
  size = 460,
}) => {
  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{ width: '100%', maxWidth: `${size}px`, aspectRatio: '1.15 / 1' }}
    >
      <svg
        viewBox="0 0 500 440"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Glass Gradient 1: Top Facet */}
          <linearGradient id="facetGlassTop" x1="160" y1="30" x2="380" y2="150" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#256B52" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#184D3B" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#0E2F24" stopOpacity="0.92" />
          </linearGradient>

          {/* Glass Highlight Top Edge */}
          <linearGradient id="edgeGleamTop" x1="180" y1="40" x2="390" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BCE3D4" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#67B89B" stopOpacity="0.3" />
          </linearGradient>

          {/* Glass Gradient 2: Mid Facet */}
          <linearGradient id="facetGlassMid" x1="130" y1="140" x2="360" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2A7B5F" stopOpacity="0.88" />
            <stop offset="50%" stopColor="#1B5541" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#103629" stopOpacity="0.95" />
          </linearGradient>

          {/* Glass Gradient 3: Bot Facet */}
          <linearGradient id="facetGlassBot" x1="110" y1="250" x2="330" y2="380" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1F624B" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#144333" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#0B261D" stopOpacity="0.98" />
          </linearGradient>

          {/* Shadow Facet Behind */}
          <linearGradient id="facetBackDepth" x1="80" y1="100" x2="260" y2="350" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#081A13" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#05120D" stopOpacity="0.1" />
          </linearGradient>

          {/* Frosted Inner Glass Specular */}
          <linearGradient id="specularGleam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
            <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Ambient Drop Shadow Blur */}
          <filter id="glassShadow" x="-10%" y="-10%" width="130%" height="130%" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="16" result="blur" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.15  0 0 0 0 0.12  0 0 0 0.35 0" />
          </filter>
        </defs>

        {/* ---------------- BACKGROUND ARCHITECTURAL AXIS LINES ---------------- */}
        <g stroke="#202623" strokeOpacity="0.12" strokeWidth="1">
          {/* Vertical Guides */}
          <line x1="280" y1="10" x2="280" y2="420" strokeDasharray="4 4" />
          <line x1="190" y1="30" x2="190" y2="390" strokeOpacity="0.07" />
          <line x1="390" y1="30" x2="390" y2="390" strokeOpacity="0.07" />

          {/* Perspective Ray Lines */}
          <line x1="80" y1="180" x2="440" y2="100" strokeOpacity="0.08" />
          <line x1="70" y1="300" x2="430" y2="220" strokeOpacity="0.08" />
        </g>

        {/* ---------------- SOFT AMBIENT CONTACT SHADOW ---------------- */}
        <path
          d="M 120 370 L 320 370 L 260 415 L 80 415 Z"
          fill="black"
          filter="url(#glassShadow)"
          opacity="0.6"
        />

        {/* ---------------- ELEMENT 3: BOTTOM SLAB (Base layer) ---------------- */}
        {/* Under shadow slab */}
        <polygon
          points="130,265 330,265 240,380 75,380"
          fill="url(#facetBackDepth)"
        />
        {/* Main bottom crystal */}
        <polygon
          points="145,260 340,260 250,375 90,375"
          fill="url(#facetGlassBot)"
          stroke="#52997F"
          strokeWidth="1.2"
          strokeOpacity="0.4"
        />
        {/* Inner specular triangle */}
        <polygon
          points="148,262 260,262 210,325 118,325"
          fill="url(#specularGleam)"
          opacity="0.75"
        />
        {/* Bright front bottom edge */}
        <line
          x1="90"
          y1="375"
          x2="250"
          y2="375"
          stroke="url(#edgeGleamTop)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* ---------------- CONNECTOR FOLD 2: Middle to Bottom ---------------- */}
        <polygon
          points="88,252 145,260 90,375 50,340"
          fill="#0C251C"
          fillOpacity="0.85"
          stroke="#42876E"
          strokeWidth="0.8"
          strokeOpacity="0.3"
        />

        {/* ---------------- ELEMENT 2: MIDDLE SLAB (Center cantilever) ---------------- */}
        {/* Middle back depth */}
        <polygon
          points="180,145 380,145 290,260 125,260"
          fill="url(#facetBackDepth)"
        />
        {/* Middle main slab */}
        <polygon
          points="190,140 385,140 295,255 135,255"
          fill="url(#facetGlassMid)"
          stroke="#68BA9C"
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        {/* Mid Inner light refraction */}
        <polygon
          points="193,142 310,142 255,210 160,210"
          fill="url(#specularGleam)"
          opacity="0.85"
        />
        {/* Top edge light gleam */}
        <line
          x1="190"
          y1="140"
          x2="385"
          y2="140"
          stroke="url(#edgeGleamTop)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* ---------------- CONNECTOR FOLD 1: Top to Middle ---------------- */}
        <polygon
          points="132,132 190,140 135,255 92,220"
          fill="#103629"
          fillOpacity="0.88"
          stroke="#4FA182"
          strokeWidth="0.8"
          strokeOpacity="0.35"
        />

        {/* ---------------- ELEMENT 1: TOP SLAB (Highest, brightest prism) ---------------- */}
        {/* Top slab back shadow */}
        <polygon
          points="225,28 425,28 335,145 170,145"
          fill="url(#facetBackDepth)"
          opacity="0.5"
        />
        {/* Top main slab */}
        <polygon
          points="235,25 430,25 340,140 180,140"
          fill="url(#facetGlassTop)"
          stroke="#7ED8B6"
          strokeWidth="1.4"
          strokeOpacity="0.6"
        />
        {/* Top glossy reflection wedge */}
        <polygon
          points="238,27 350,27 290,95 200,95"
          fill="url(#specularGleam)"
          opacity="0.95"
        />
        {/* Razor-sharp glass top rim */}
        <line
          x1="235"
          y1="25"
          x2="430"
          y2="25"
          stroke="url(#edgeGleamTop)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Left sharp leading bevel edge */}
        <line
          x1="235"
          y1="25"
          x2="180"
          y2="140"
          stroke="#C8F5E5"
          strokeWidth="1.6"
          strokeOpacity="0.8"
          strokeLinecap="round"
        />

        {/* ---------------- AMBIENT PRISM HIGHLIGHT DOTS ---------------- */}
        <circle cx="235" cy="25" r="2.5" fill="#FFFFFF" opacity="0.95" />
        <circle cx="430" cy="25" r="2" fill="#FFFFFF" opacity="0.8" />
        <circle cx="180" cy="140" r="2" fill="#8CE1C2" opacity="0.9" />
        <circle cx="340" cy="140" r="2" fill="#8CE1C2" opacity="0.7" />
        <circle cx="135" cy="255" r="2" fill="#60BD9B" opacity="0.8" />
      </svg>
    </div>
  );
};
