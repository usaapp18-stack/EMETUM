import React, { useState } from 'react';
import { QrCode, MapPin, Layers } from 'lucide-react';
import { EmetumMark } from '../brand/EmetumLogo';

interface SkladinShiftPreset {
  id: string;
  label: string;
  warehouse: string;
  zone: string;
  employee: string;
  position: string;
  windowLabel: string;
  totalMinutes: number;
  defaultBreak: 0 | 30 | 60 | 90;
  payType: 'hourly' | 'shift';
  hourlyRate?: number;
  shiftRate?: number;
  nightBonus: number;
  seniorBonus: number;
  gpsDistanceMeters: number;
}

const SKLADIN_PRESETS: SkladinShiftPreset[] = [
  {
    id: 'day12',
    label: 'СК-1 Северный · День 12ч',
    warehouse: 'СК-1 · Северный терминал',
    zone: 'Комплектация',
    employee: 'Морозов А.',
    position: 'Сборщик / упаковщик',
    windowLabel: '08:00 – 20:00',
    totalMinutes: 720,
    defaultBreak: 60,
    payType: 'hourly',
    hourlyRate: 350,
    nightBonus: 0,
    seniorBonus: 0,
    gpsDistanceMeters: 42,
  },
  {
    id: 'night12',
    label: 'СК-2 Восток · Ночь 12ч',
    warehouse: 'СК-2 · Хаб Восток',
    zone: 'Приёмка',
    employee: 'Громова И.',
    position: 'Кладовщик · старший',
    windowLabel: '20:00 – 08:00',
    totalMinutes: 720,
    defaultBreak: 60,
    payType: 'shift',
    shiftRate: 3500,
    nightBonus: 500,
    seniorBonus: 500,
    gpsDistanceMeters: 18,
  },
  {
    id: 'part6',
    label: 'СК-1 Северный · Усиление 6ч',
    warehouse: 'СК-1 · Северный терминал',
    zone: 'Упаковка',
    employee: 'Савельев К.',
    position: 'Упаковщик',
    windowLabel: '14:00 – 20:00',
    totalMinutes: 360,
    defaultBreak: 0,
    payType: 'hourly',
    hourlyRate: 350,
    nightBonus: 0,
    seniorBonus: 0,
    gpsDistanceMeters: 65,
  },
];

const BREAK_OPTIONS: Array<0 | 30 | 60 | 90> = [0, 30, 60, 90];

export const SkladinShowcase: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('day12');
  const [breakMinutes, setBreakMinutes] = useState<0 | 30 | 60 | 90>(60);

  const active =
    SKLADIN_PRESETS.find((item) => item.id === selectedId) || SKLADIN_PRESETS[0];

  const handleSelectPreset = (preset: SkladinShiftPreset) => {
    setSelectedId(preset.id);
    setBreakMinutes(preset.defaultBreak);
  };

  const workedHours = Number(
    (Math.max(0, active.totalMinutes - breakMinutes) / 60).toFixed(1),
  );
  const basePay =
    active.payType === 'hourly'
      ? Math.round(workedHours * (active.hourlyRate || 350))
      : active.shiftRate || 3500;
  const bonusesTotal = active.nightBonus + active.seniorBonus;
  const totalPay = basePay + bonusesTotal;

  const formatMoney = (val: number) => `${val.toLocaleString('ru-RU')} ₽`;

  return (
    <div className="w-full bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] overflow-hidden text-[#202623]">
      {/* Top Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#E7EAE4] border-b border-[#202623]/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <EmetumMark size={20} />
          <span className="font-mono text-xs font-bold tracking-wider text-[#202623]">
            SKLADIN · СКЛАДСКИЕ СМЕНЫ И ФОТ
          </span>
        </div>
        <span className="text-xs font-mono text-[#4B544F]">
          QR-проходная · GPS 300 м · Расчёт смены
        </span>
      </div>

      <div className="p-4 sm:p-6 space-y-6 tabular-nums">
        {/* Preset Selector Tabs */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#202623]/12">
          {SKLADIN_PRESETS.map((preset) => {
            const isSelected = preset.id === active.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`pb-2.5 text-xs transition-colors cursor-pointer whitespace-nowrap border-b-2 -mb-px ${
                  isSelected
                    ? 'text-[#202623] font-bold border-[#197A59]'
                    : 'text-[#4B544F] font-medium border-transparent hover:text-[#202623]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Break duration controls for transparent calculation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#202623]/10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-xs font-semibold text-[#2C3430]">
              Учёт обеда при Check-out:
            </span>
            <div className="flex items-center gap-3.5">
              {BREAK_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setBreakMinutes(mins)}
                  className={`pb-0.5 text-xs font-mono transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
                    breakMinutes === mins
                      ? 'text-[#202623] font-bold border-[#197A59]'
                      : 'text-[#4B544F] border-transparent hover:text-[#202623]'
                  }`}
                >
                  {mins} мин
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B544F]">
            <span className="inline-flex items-center gap-1 font-medium text-[#136045]">
              <QrCode className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              QR-проходная ✓
            </span>
            <span className="text-[#202623]/30" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#136045]">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              GPS {active.gpsDistanceMeters} м / 300 м ✓
            </span>
          </div>
        </div>

        {/* Active Shift Metrics */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:gap-0 lg:divide-x lg:divide-[#202623]/12 py-1">
          <div className="lg:pr-5">
            <span className="text-xs text-[#4B544F] block mb-1">Сотрудник и участок</span>
            <span className="text-sm sm:text-base font-bold text-[#202623] block">
              {active.employee}
            </span>
            <span className="text-xs text-[#4B544F] mt-1 inline-flex items-center gap-1">
              <Layers className="w-3 h-3 text-[#136045] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              {active.zone} · {active.position}
            </span>
          </div>

          <div className="lg:px-5">
            <span className="text-xs text-[#4B544F] block mb-1">Чистое время смены</span>
            <span className="text-sm sm:text-base font-bold text-[#202623] block font-mono">
              {workedHours.toFixed(1)} ч
            </span>
            <span className="text-xs text-[#4B544F] mt-1 block font-mono">
              {active.windowLabel} (−{breakMinutes} мин)
            </span>
          </div>

          <div className="lg:px-5">
            <span className="text-xs text-[#4B544F] block mb-1">Тариф и надбавки</span>
            <span className="text-sm sm:text-base font-bold text-[#202623] block font-mono">
              {active.payType === 'hourly'
                ? `${active.hourlyRate} ₽/ч`
                : `${formatMoney(active.shiftRate || 3500)}/см`}
            </span>
            <span className="text-xs text-[#4B544F] mt-1 block">
              {bonusesTotal > 0
                ? `Надбавки: +${formatMoney(bonusesTotal)} (ночь/старший)`
                : 'Один чекин на дату (UNIQUE)'}
            </span>
          </div>

          <div className="lg:pl-5">
            <span className="text-xs text-[#4B544F] block mb-1">Начислено к ФОТ</span>
            <span className="text-sm sm:text-base font-bold text-[#136045] block font-mono">
              {formatMoney(totalPay)}
            </span>
            <span className="text-xs text-[#4B544F] mt-1 block">
              Готово для табеля Excel / PDF
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
