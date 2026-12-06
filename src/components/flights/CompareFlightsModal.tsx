import React from 'react';
import { X, Scale, CheckCircle2, Luggage } from 'lucide-react';
import type { FlightItem, PromoEvaluation } from '../../types/flight';
import { formatCurrency, formatDuration } from '../../utils/formatters';
import { applyPromoPrice } from '../../utils/promoEligibility';

interface CompareFlightsModalProps {
  isOpen: boolean;
  legLabel: string;
  flights: FlightItem[];
  promoEvaluation: PromoEvaluation;
  onSelectFlight: (flightId: string) => void;
  onClose: () => void;
}

export const CompareFlightsModal: React.FC<CompareFlightsModalProps> = ({
  isOpen,
  legLabel,
  flights,
  promoEvaluation,
  onSelectFlight,
  onClose,
}) => {
  if (!isOpen || flights.length === 0) return null;

  const cheapestPrice = Math.min(
    ...flights.map((f) => applyPromoPrice(f.price, promoEvaluation))
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 bg-[#0F172A]/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-white w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#00843D]" />
            <div>
              <h2 id="compare-modal-title" className="text-base font-bold text-[#0F172A]">
                Bandingkan Jadwal — {legLabel}
              </h2>
              <p className="text-xs text-[#475569]">
                Perbandingan berdampingan untuk membantu memilih jadwal & harga terbaik.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup perbandingan jadwal"
            className="p-1.5 rounded-lg hover:bg-[#F1F5F9] text-[#475569]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {flights.map((flight) => {
            const finalPrice = applyPromoPrice(flight.price, promoEvaluation);
            const isCheapest = finalPrice === cheapestPrice;
            const hasDiscount = finalPrice < flight.price;

            return (
              <div
                key={flight.id}
                className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
                  isCheapest
                    ? 'border-2 border-[#00843D] bg-[#E6F4EC]/30'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#E6F4EC] text-[#005226]">
                      {flight.flightNumber}
                    </span>
                    {isCheapest && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#14532D] bg-[#DCFCE7] px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="h-3 w-3" />
                        Termurah
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="text-lg font-bold text-[#0F172A]">
                      {flight.departureTime} → {flight.arrivalTime}
                    </div>
                    <div className="text-xs text-[#475569]">
                      {flight.origin} – {flight.destination} · {formatDuration(flight.durationMinutes)}
                    </div>
                  </div>

                  <div className="text-xs text-[#475569] space-y-1 pt-2 border-t border-[#E2E8F0]">
                    <div>Pesawat: {flight.aircraft}</div>
                    <div className="inline-flex items-center gap-1">
                      <Luggage className="h-3.5 w-3.5 text-[#00843D]" />
                      <span>Bagasi {flight.baggageKg} kg</span>
                    </div>
                    <div>Sisa kursi: {flight.seatsLeft} kursi</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
                  <div>
                    {hasDiscount && (
                      <div className="text-xs text-[#94A3B8] line-through">
                        {formatCurrency(flight.price)}
                      </div>
                    )}
                    <div className="text-base font-bold text-[#00843D]">
                      {formatCurrency(finalPrice)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectFlight(flight.id);
                      onClose();
                    }}
                    className="w-full h-9 rounded-lg bg-[#00843D] hover:bg-[#006B31] text-white text-xs font-semibold transition-colors"
                  >
                    Pilih Jadwal Ini
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
