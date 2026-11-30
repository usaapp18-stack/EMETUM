import React, { useState } from 'react';
import { EmetumMark } from '../brand/EmetumLogo';

interface CutPiece {
  label: string;
  w: number;
  h: number;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  tone: 'cyan' | 'slate' | 'dark';
}

interface RollPreset {
  rollWidth: number;
  rollLength: number;
  efficiency: string;
  wasteArea: string;
  totalPieces: number;
  pieces: CutPiece[];
}

const PRESETS: Record<'3' | '4' | '5', RollPreset> = {
  '3': {
    rollWidth: 3.0,
    rollLength: 10.0,
    efficiency: '91.4%',
    wasteArea: '2.58 м²',
    totalPieces: 6,
    pieces: [
      { label: '2.0 × 3.0 м', w: 2, h: 3, xPct: 0, yPct: 0, wPct: 30, hPct: 66, tone: 'cyan' },
      { label: '1.0 × 3.0 м', w: 1, h: 3, xPct: 0, yPct: 66, wPct: 30, hPct: 34, tone: 'dark' },
      { label: '2.5 × 3.5 м', w: 2.5, h: 3.5, xPct: 30, yPct: 0, wPct: 35, hPct: 83, tone: 'slate' },
      { label: '1.5 × 2.5 м', w: 1.5, h: 2.5, xPct: 65, yPct: 0, wPct: 25, hPct: 50, tone: 'cyan' },
      { label: '1.5 × 2.5 м', w: 1.5, h: 2.5, xPct: 65, yPct: 50, wPct: 25, hPct: 50, tone: 'dark' },
    ],
  },
  '4': {
    rollWidth: 4.0,
    rollLength: 10.0,
    efficiency: '95.8%',
    wasteArea: '1.68 м²',
    totalPieces: 7,
    pieces: [
      { label: '2.0 × 3.0 м', w: 2, h: 3, xPct: 0, yPct: 0, wPct: 30, hPct: 50, tone: 'cyan' },
      { label: '2.0 × 3.0 м', w: 2, h: 3, xPct: 0, yPct: 50, wPct: 30, hPct: 50, tone: 'dark' },
      { label: '2.5 × 4.0 м', w: 2.5, h: 4, xPct: 30, yPct: 0, wPct: 40, hPct: 62, tone: 'slate' },
      { label: '1.5 × 4.0 м', w: 1.5, h: 4, xPct: 30, yPct: 62, wPct: 40, hPct: 38, tone: 'cyan' },
      { label: '2.6 × 3.0 м', w: 2.6, h: 3, xPct: 70, yPct: 0, wPct: 26, hPct: 75, tone: 'dark' },
    ],
  },
  '5': {
    rollWidth: 5.0,
    rollLength: 10.0,
    efficiency: '93.2%',
    wasteArea: '3.40 м²',
    totalPieces: 8,
    pieces: [
      { label: '3.0 × 4.0 м', w: 3, h: 4, xPct: 0, yPct: 0, wPct: 40, hPct: 60, tone: 'slate' },
      { label: '2.0 × 4.0 м', w: 2, h: 4, xPct: 0, yPct: 60, wPct: 40, hPct: 40, tone: 'cyan' },
      { label: '2.5 × 3.5 м', w: 2.5, h: 3.5, xPct: 40, yPct: 0, wPct: 35, hPct: 50, tone: 'dark' },
      { label: '2.5 × 3.5 м', w: 2.5, h: 3.5, xPct: 40, yPct: 50, wPct: 35, hPct: 50, tone: 'cyan' },
      { label: '1.8 × 4.5 м', w: 1.8, h: 4.5, xPct: 75, yPct: 0, wPct: 18, hPct: 90, tone: 'slate' },
    ],
  },
};

export const CarpetLabShowcase: React.FC = () => {
  const [rollWidth, setRollWidth] = useState<'3' | '4' | '5'>('4');
  const preset = PRESETS[rollWidth];

  const toneClasses = {
    cyan: 'bg-[#197A59]/18 border-[#136045] text-[#202623]',
    dark: 'bg-[#202623] border-[#202623] text-[#F3F4F1]',
    slate: 'bg-[#202623]/12 border-[#202623]/65 text-[#202623]',
  };

  return (
    <div className="w-full bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] overflow-hidden text-[#202623]">
      {/* Top Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#E7EAE4] border-b border-[#202623]/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <EmetumMark size={20} />
          <span className="font-mono text-xs font-bold tracking-wider text-[#202623]">
            CARPETLAB · РАСКРОЙ РУЛОНА
          </span>
        </div>
        <span className="text-xs font-mono text-[#4B544F]">
          Симуляция карты раскладки
        </span>
      </div>

      <div className="p-4 sm:p-6 space-y-6 tabular-nums">
        {/* Controls & Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202623]/12 pb-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-xs font-semibold text-[#2C3430]">
              Ширина рулона:
            </span>
            <div className="flex items-center gap-4">
              {(['3', '4', '5'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setRollWidth(w)}
                  className={`pb-0.5 text-xs font-mono transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
                    rollWidth === w
                      ? 'text-[#202623] font-bold border-[#197A59]'
                      : 'text-[#4B544F] border-transparent hover:text-[#202623]'
                  }`}
                >
                  {w}.0 м
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span>
              Полезный выход:{' '}
              <strong className="font-mono text-[#136045] text-sm">{preset.efficiency}</strong>
            </span>
            <span className="text-[#202623]/40" aria-hidden="true">·</span>
            <span>
              Отход:{' '}
              <strong className="font-mono text-[#202623]">{preset.wasteArea}</strong>
            </span>
            <span className="text-[#202623]/40" aria-hidden="true">·</span>
            <span>
              Изделий:{' '}
              <strong className="font-mono text-[#202623]">{preset.totalPieces} шт</strong>
            </span>
          </div>
        </div>

        {/* Direct Visual Cutting Map */}
        <div>
          <div className="relative w-full h-44 sm:h-52 bg-[#E7EAE4] border border-dashed border-[#202623]/30 overflow-hidden">
            {preset.pieces.map((piece, idx) => (
              <div
                key={idx}
                style={{
                  left: `${piece.xPct}%`,
                  top: `${piece.yPct}%`,
                  width: `${piece.wPct}%`,
                  height: `${piece.hPct}%`,
                }}
                className={`absolute border flex items-center justify-center p-1 text-center font-mono text-[11px] font-semibold transition-all duration-200 ${toneClasses[piece.tone]}`}
              >
                <span className="truncate">{piece.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-2.5 flex flex-wrap justify-between gap-2 text-[11px] font-mono text-[#4B544F]">
            <span>0.0 м</span>
            <span>Длина: {preset.rollLength}.0 м × Ширина: {preset.rollWidth}.0 м</span>
            <span>{preset.rollLength}.0 м</span>
          </div>
        </div>
      </div>
    </div>
  );
};
