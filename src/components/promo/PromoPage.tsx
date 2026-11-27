import React, { useState } from 'react';
import { Tag, Calendar, MapPin, CheckCircle2, X, Clock } from 'lucide-react';
import type { PromoItem } from '../../types/flight';
import { PROMOS } from '../../services/mockData';
import { formatShortDate } from '../../utils/formatters';

interface PromoPageProps {
  onApplyPromo: (code: string) => void;
}

export const PromoPage: React.FC<PromoPageProps> = ({ onApplyPromo }) => {
  const [selectedPromo, setSelectedPromo] = useState<PromoItem | null>(null);

  const statusBadge = (status: PromoItem['status']) => {
    if (status === 'active') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#14532D]">
          <CheckCircle2 className="h-3 w-3" />
          Aktif
        </span>
      );
    }
    if (status === 'ending_soon') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E]">
          <Clock className="h-3 w-3" />
          Segera Berakhir
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F1F5F9] text-[#475569]">
        Berakhir
      </span>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
          Promo Penerbangan Citilink
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Setiap promo menampilkan periode pemesanan, periode terbang, rute berlaku, dan syarat
          ketentuan secara jelas agar Anda tidak perlu menebak ketersediaannya.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PROMOS.map((promo) => (
          <article
            key={promo.id}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-[#E6F4EC] text-[#005226]">
                  <Tag className="h-3.5 w-3.5" />
                  {promo.code}
                </span>
                {statusBadge(promo.status)}
              </div>

              <div>
                <h2 className="text-base font-bold text-[#0F172A]">{promo.title}</h2>
                <p className="text-sm text-[#475569] mt-1">{promo.subtitle}</p>
              </div>

              <div className="text-xs text-[#475569] space-y-1.5 pt-2 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#00843D] shrink-0" />
                  <span>
                    Terbang: {formatShortDate(promo.travelStart)} –{' '}
                    {formatShortDate(promo.travelEnd)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#00843D] shrink-0" />
                  <span>
                    Rute:{' '}
                    {promo.validRoutes.includes('ALL')
                      ? 'Semua rute domestik'
                      : promo.validRoutes.slice(0, 4).join(', ')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedPromo(promo)}
                className="flex-1 h-10 rounded-[10px] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-sm font-semibold text-[#0F172A] transition-colors"
              >
                Lihat Syarat
              </button>
              <button
                type="button"
                onClick={() => onApplyPromo(promo.code)}
                className="flex-1 h-10 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-sm font-semibold transition-colors"
              >
                Gunakan
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Promo Detail Modal / Sheet */}
      {selectedPromo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="promo-detail-title"
          className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#E6F4EC] text-[#005226]">
                    {selectedPromo.code}
                  </span>
                  {statusBadge(selectedPromo.status)}
                </div>
                <h2 id="promo-detail-title" className="text-lg font-bold text-[#0F172A]">
                  {selectedPromo.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPromo(null)}
                aria-label="Tutup detail promo"
                className="p-1.5 rounded-lg hover:bg-[#F1F5F9] text-[#475569]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-[#475569]">{selectedPromo.subtitle}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 text-xs">
              <div>
                <div className="text-[#475569]">Periode Pemesanan</div>
                <div className="font-semibold text-[#0F172A] mt-0.5">
                  {selectedPromo.bookingPeriod}
                </div>
              </div>
              <div>
                <div className="text-[#475569]">Periode Terbang</div>
                <div className="font-semibold text-[#0F172A] mt-0.5">
                  {formatShortDate(selectedPromo.travelStart)} –{' '}
                  {formatShortDate(selectedPromo.travelEnd)}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#0F172A] mb-2">Syarat & Ketentuan</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#475569]">
                {selectedPromo.terms.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedPromo(null)}
                className="flex-1 h-11 rounded-[10px] border border-[#E2E8F0] text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const code = selectedPromo.code;
                  setSelectedPromo(null);
                  onApplyPromo(code);
                }}
                className="flex-1 h-11 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-sm font-semibold"
              >
                Gunakan pada Pencarian
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
