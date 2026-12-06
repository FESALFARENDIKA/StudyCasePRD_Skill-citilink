import React from 'react';
import { CalendarDays } from 'lucide-react';
import { addDaysIso, getTodayIsoDate } from '../../utils/validation';
import { formatCurrency } from '../../utils/formatters';

interface DatePriceStripProps {
  selectedDate: string;
  origin: string;
  destination: string;
  onSelectDate: (isoDate: string) => void;
}

const SHORT_DAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const SHORT_MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function formatStripLabel(iso: string): { dayName: string; dateText: string } {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return {
    dayName: SHORT_DAYS_ID[dt.getDay()] ?? '',
    dateText: `${d} ${SHORT_MONTHS_ID[(m || 1) - 1] ?? ''}`,
  };
}

function estimatePriceForOffset(origin: string, destination: string, dayNumber: number): number {
  const base =
    origin === 'SUB' && destination === 'CGK'
      ? 740000
      : origin === 'DPS' || destination === 'DPS'
        ? 875000
        : 820000;
  const variation = ((dayNumber * 35000) % 105000);
  return base + variation;
}

export const DatePriceStrip: React.FC<DatePriceStripProps> = ({
  selectedDate,
  origin,
  destination,
  onSelectDate,
}) => {
  const todayIso = getTodayIsoDate();
  const offsets = [-3, -2, -1, 0, 1, 2, 3];

  const items = offsets
    .map((offset) => addDaysIso(selectedDate, offset))
    .filter((iso) => iso >= todayIso);

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-2 shadow-xs">
      <div className="flex items-center justify-between text-xs text-[#475569]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
          <CalendarDays className="h-3.5 w-3.5 text-[#00843D]" />
          <span>Geser Tanggal Berangkat (±3 Hari)</span>
        </span>
        <span className="text-[11px]">Estimasi mulai dari</span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {items.map((iso) => {
          const { dayName, dateText } = formatStripLabel(iso);
          const dayNum = Number(iso.split('-')[2] ?? 1);
          const estPrice = estimatePriceForOffset(origin, destination, dayNum);
          const isSelected = iso === selectedDate;

          return (
            <button
              key={iso}
              type="button"
              onClick={() => {
                if (!isSelected) onSelectDate(iso);
              }}
              aria-pressed={isSelected}
              className={`min-w-[96px] px-3 py-2 rounded-xl border text-left transition-colors shrink-0 ${
                isSelected
                  ? 'bg-[#00843D] border-[#00843D] text-white shadow-xs'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A] hover:border-[#00843D]'
              }`}
            >
              <div
                className={`text-[11px] font-medium ${
                  isSelected ? 'text-white/85' : 'text-[#475569]'
                }`}
              >
                {dayName}, {dateText}
              </div>
              <div
                className={`text-xs font-bold mt-0.5 ${
                  isSelected ? 'text-white' : 'text-[#00843D]'
                }`}
              >
                {formatCurrency(estPrice)}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
