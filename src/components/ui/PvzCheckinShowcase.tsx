import React, { useState } from 'react';
import { EmetumMark } from '../brand/EmetumLogo';

interface PvzPoint {
  id: string;
  name: string;
  manager: string;
  shiftTime: string;
  shiftStatus: 'Вовремя' | 'Опоздание 8 мин';
  cashExpected: string;
  cashFact: string;
  cashDiff: string;
  parcelsIssued: number;
}

const PVZ_POINTS: PvzPoint[] = [
  {
    id: 'center',
    name: 'ПВЗ Центральный · №14',
    manager: 'Алексеева М.',
    shiftTime: '08:56 – 21:00',
    shiftStatus: 'Вовремя',
    cashExpected: '48 250 ₽',
    cashFact: '48 250 ₽',
    cashDiff: '0 ₽',
    parcelsIssued: 314,
  },
  {
    id: 'north',
    name: 'ПВЗ Северный · №07',
    manager: 'Соколов Д.',
    shiftTime: '09:08 – 21:00',
    shiftStatus: 'Опоздание 8 мин',
    cashExpected: '32 100 ₽',
    cashFact: '32 100 ₽',
    cashDiff: '0 ₽',
    parcelsIssued: 218,
  },
  {
    id: 'south',
    name: 'ПВЗ Южный · №21',
    manager: 'Ковалёва Е.',
    shiftTime: '08:52 – 21:00',
    shiftStatus: 'Вовремя',
    cashExpected: '61 400 ₽',
    cashFact: '61 400 ₽',
    cashDiff: '0 ₽',
    parcelsIssued: 405,
  },
];

export const PvzCheckinShowcase: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('center');
  const active = PVZ_POINTS.find((p) => p.id === selectedId) || PVZ_POINTS[0];

  return (
    <div className="w-full bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] overflow-hidden text-[#202623]">
      {/* Top Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#E7EAE4] border-b border-[#202623]/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <EmetumMark size={20} />
          <span className="font-mono text-xs font-bold tracking-wider text-[#202623]">
            PVZ CHECKIN WEB
          </span>
        </div>
        <span className="text-xs font-mono text-[#4B544F]">
          Контроль смен и кассы
        </span>
      </div>

      <div className="p-4 sm:p-6 space-y-6 tabular-nums">
        {/* Point Selector Tabs */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#202623]/12">
          {PVZ_POINTS.map((point) => {
            const isSelected = point.id === active.id;
            return (
              <button
                key={point.id}
                type="button"
                onClick={() => setSelectedId(point.id)}
                className={`pb-2.5 text-xs transition-colors cursor-pointer whitespace-nowrap border-b-2 -mb-px ${
                  isSelected
                    ? 'text-[#202623] font-bold border-[#197A59]'
                    : 'text-[#4B544F] font-medium border-transparent hover:text-[#202623]'
                }`}
              >
                {point.name}
              </button>
            );
          })}
        </div>

        {/* Active Shift Metrics */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:gap-0 lg:divide-x lg:divide-[#202623]/12 py-1">
          <div className="lg:pr-5">
            <span className="text-xs text-[#4B544F] block mb-1">Оператор смены</span>
            <span className="text-sm sm:text-base font-bold text-[#202623] block">{active.manager}</span>
            <span className="text-xs text-[#4B544F] mt-1 block font-mono">{active.shiftTime}</span>
          </div>

          <div className="lg:px-5">
            <span className="text-xs text-[#4B544F] block mb-1">Отметка открытия смены</span>
            <span
              className={`text-sm sm:text-base font-bold block ${
                active.shiftStatus === 'Вовремя' ? 'text-[#136045]' : 'text-amber-800'
              }`}
            >
              {active.shiftStatus}
            </span>
            <span className="text-xs text-[#4B544F] mt-1 block">Геолокация подтверждена</span>
          </div>

          <div className="lg:px-5">
            <span className="text-xs text-[#4B544F] block mb-1">Сверка кассы</span>
            <span className="text-sm sm:text-base font-bold text-[#202623] block font-mono">
              {active.cashFact}
            </span>
            <span className="text-xs text-[#136045] font-semibold mt-1 block">
              Расхождение: {active.cashDiff}
            </span>
          </div>

          <div className="lg:pl-5">
            <span className="text-xs text-[#4B544F] block mb-1">Выдано за смену</span>
            <span className="text-sm sm:text-base font-bold text-[#202623] block font-mono">
              {active.parcelsIssued} посылок
            </span>
            <span className="text-xs text-[#4B544F] mt-1 block">Среднее время: 42 сек</span>
          </div>
        </div>
      </div>
    </div>
  );
};
