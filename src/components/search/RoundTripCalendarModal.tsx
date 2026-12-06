import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Calendar, Trash2 } from 'lucide-react';
import type { TripType } from '../../types/flight';
import { getTodayIsoDate } from '../../utils/validation';
import { formatShortDate } from '../../utils/formatters';

interface RoundTripCalendarModalProps {
  isOpen: boolean;
  tripType: TripType;
  initialDeparture: string;
  initialReturn: string;
  onApply: (departureDate: string, returnDate: string) => void;
  onClose: () => void;
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAYS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toIso(year: number, monthZeroBased: number, day: number): string {
  const m = String(monthZeroBased + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export const RoundTripCalendarModal: React.FC<RoundTripCalendarModalProps> = ({
  isOpen,
  tripType,
  initialDeparture,
  initialReturn,
  onApply,
  onClose,
}) => {
  const todayIso = getTodayIsoDate();
  const seedIso = initialDeparture || todayIso;
  const [seedY, seedM] = seedIso.split('-').map(Number);

  const [viewYear, setViewYear] = useState(seedY);
  const [viewMonth, setViewMonth] = useState((seedM || 1) - 1);
  const [depDate, setDepDate] = useState(initialDeparture);
  const [retDate, setRetDate] = useState(initialReturn);
  const [step, setStep] = useState<'departure' | 'return'>(
    initialDeparture && tripType === 'round-trip' && !initialReturn ? 'return' : 'departure'
  );

  const daysGrid = useMemo(() => {
    const firstDayJs = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun..6=Sat
    const leadingEmpty = (firstDayJs + 6) % 7; // Monday=0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: ({ day: number; iso: string } | null)[] = [];
    for (let i = 0; i < leadingEmpty; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: toIso(viewYear, viewMonth, d) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  if (!isOpen) return null;

  const isRoundTrip = tripType === 'round-trip';

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (iso: string) => {
    if (iso < todayIso) return;

    if (!isRoundTrip) {
      setDepDate(iso);
      setRetDate('');
      return;
    }

    if (step === 'departure') {
      setDepDate(iso);
      if (retDate && retDate < iso) {
        setRetDate('');
      }
      setStep('return');
    } else {
      if (!depDate || iso < depDate) {
        setDepDate(iso);
        setRetDate('');
        setStep('return');
      } else {
        setRetDate(iso);
        setStep('departure');
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendar-modal-title"
      className="fixed inset-0 z-50 bg-[#0F172A]/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-4 sm:p-5 space-y-4 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#00843D]" />
            <h2 id="calendar-modal-title" className="text-base font-bold text-[#0F172A]">
              {isRoundTrip ? 'Pilih Tanggal Pergi & Pulang' : 'Pilih Tanggal Keberangkatan'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kalender"
            className="p-1.5 rounded-lg hover:bg-[#F1F5F9] text-[#475569]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Selected Range Summary */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setStep('departure')}
            className={`text-left p-2.5 rounded-xl border transition-colors ${
              step === 'departure'
                ? 'border-[#00843D] bg-[#E6F4EC]/70'
                : 'border-[#E2E8F0] bg-[#F8FAFC]'
            }`}
          >
            <div className="text-[11px] font-medium text-[#475569]">Tanggal Berangkat</div>
            <div className="text-xs font-bold text-[#0F172A] mt-0.5">
              {depDate ? formatShortDate(depDate) : 'Belum dipilih'}
            </div>
          </button>

          {isRoundTrip ? (
            <button
              type="button"
              onClick={() => setStep('return')}
              className={`text-left p-2.5 rounded-xl border transition-colors ${
                step === 'return'
                  ? 'border-[#00843D] bg-[#E6F4EC]/70'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <div className="text-[11px] font-medium text-[#475569]">Tanggal Kembali</div>
              <div
                className={`text-xs font-bold mt-0.5 ${
                  retDate ? 'text-[#0F172A]' : 'text-[#D97706]'
                }`}
              >
                {retDate ? formatShortDate(retDate) : 'Belum dipilih'}
              </div>
            </button>
          ) : (
            <div className="p-2.5 rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] flex items-center text-[11px] text-[#64748B]">
              Sekali Jalan (tanpa tanggal kembali)
            </div>
          )}
        </div>

        {/* Contextual Hint */}
        <div className="text-xs font-medium px-3 py-2 rounded-lg bg-[#E0F2FE] text-[#075985]">
          {!isRoundTrip
            ? 'Ketuk tanggal yang Anda inginkan untuk keberangkatan.'
            : step === 'return'
              ? 'Sekarang pilih tanggal kembali (harus sama atau setelah tanggal berangkat).'
              : 'Pilih tanggal keberangkatan terlebih dahulu.'}
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="h-9 w-9 rounded-lg border border-[#E2E8F0] flex items-center justify-center hover:bg-[#F1F5F9]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-bold text-[#0F172A]">
            {MONTH_NAMES_ID[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="h-9 w-9 rounded-lg border border-[#E2E8F0] flex items-center justify-center hover:bg-[#F1F5F9]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div>
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS_ID.map((day) => (
              <div
                key={day}
                className="text-center text-[11px] font-semibold text-[#64748B] py-1"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {daysGrid.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-10" />;
              }

              const isPast = cell.iso < todayIso;
              const isDep = cell.iso === depDate;
              const isRet = isRoundTrip && cell.iso === retDate;
              const isInRange =
                isRoundTrip &&
                Boolean(depDate) &&
                Boolean(retDate) &&
                cell.iso > depDate &&
                cell.iso < retDate;
              const isToday = cell.iso === todayIso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleDayClick(cell.iso)}
                  aria-label={`Pilih ${formatShortDate(cell.iso)}`}
                  className={`h-10 rounded-lg text-xs font-semibold flex flex-col items-center justify-center transition-colors ${
                    isPast
                      ? 'text-[#CBD5E1] cursor-not-allowed'
                      : isDep || isRet
                        ? 'bg-[#00843D] text-white shadow-xs'
                        : isInRange
                          ? 'bg-[#E6F4EC] text-[#005226]'
                          : isToday
                            ? 'border border-[#00843D] text-[#00843D] hover:bg-[#E6F4EC]/50'
                            : 'text-[#0F172A] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <span>{cell.day}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
          {isRoundTrip && retDate ? (
            <button
              type="button"
              onClick={() => {
                setRetDate('');
                setStep('return');
              }}
              className="h-10 px-3 rounded-lg text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2] inline-flex items-center gap-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus Tgl Kembali</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-[10px] border border-[#E2E8F0] text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onApply(depDate, isRoundTrip ? retDate : '');
                onClose();
              }}
              className="h-10 px-5 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-xs font-semibold"
            >
              Terapkan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
