import React, { useEffect, useState } from 'react';
import { Loader2, Clock, XCircle, Plane } from 'lucide-react';
import type { SearchQuery, SearchStatus } from '../../types/flight';
import { formatPassengerSummary, formatShortDate } from '../../utils/formatters';

interface SearchingPageProps {
  query: SearchQuery;
  status: Extract<SearchStatus, 'Searching' | 'ExtendedWait'>;
  onCancel: () => void;
}

export const SearchingPage: React.FC<SearchingPageProps> = ({
  query,
  status,
  onCancel,
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setElapsedSec(0);
    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const isExtended = status === 'ExtendedWait';
  const isRoundTrip = query.tripType === 'round-trip';

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Context Summary Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-bold text-base text-[#0F172A]">
            <Plane className="h-4 w-4 text-[#00843D] shrink-0" />
            <span>
              {query.origin} {isRoundTrip ? '↔' : '→'} {query.destination}
            </span>
          </div>
          <p className="text-xs text-[#475569] mt-0.5 truncate">
            {formatShortDate(query.departureDate)}
            {isRoundTrip ? ` – ${formatShortDate(query.returnDate)}` : ''} ·{' '}
            {formatPassengerSummary(query.passengers)}
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#475569] shrink-0">
          {elapsedSec} dtk
        </span>
      </div>

      {/* Dynamic Status Banner (UX-01 & UX-04) */}
      <div
        role="status"
        aria-live="polite"
        className={`rounded-2xl p-5 border transition-colors ${
          isExtended
            ? 'bg-[#FEF3C7] border-[#F59E0B]/50 text-[#92400E]'
            : 'bg-[#E0F2FE] border-[#0284C7]/35 text-[#075985]'
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
              isExtended ? 'bg-[#F59E0B]/20 text-[#B45309]' : 'bg-[#0284C7]/15 text-[#0284C7]'
            }`}
          >
            {isExtended ? (
              <Clock className="h-5 w-5" />
            ) : (
              <Loader2 className="h-5 w-5 animate-spin" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wide">
                {isExtended ? 'Status: Waktu Tunggu Lebih Lama' : 'Status: Sedang Mencari'}
              </span>
            </div>
            <h2 className="text-base font-semibold mt-1">
              {isExtended
                ? 'Pencarian membutuhkan waktu lebih lama dari biasanya.'
                : `Sedang mencari jadwal penerbangan tersedia untuk rute ${query.origin} – ${query.destination}...`}
            </h2>
            <p className="text-sm mt-1 opacity-90">
              {isExtended
                ? 'Sistem masih memproses permintaan Anda dan tidak mengalami macet. Anda dapat menunggu sebentar atau membatalkan pencarian.'
                : 'Mohon tunggu sebentar. Sistem sedang memeriksa ketersediaan kursi dan harga terbaru.'}
            </p>
          </div>
        </div>

        {/* Indeterminate / Active Progress Bar */}
        <div className="mt-4 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isExtended ? 'bg-[#D97706] w-4/5 animate-pulse' : 'bg-[#0284C7] w-2/5 animate-pulse'
            }`}
          />
        </div>
      </div>

      {/* Skeleton Flight Cards */}
      <div className="space-y-3" aria-hidden="true">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 rounded skeleton-shimmer" />
              <div className="h-5 w-28 rounded skeleton-shimmer" />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="h-6 w-20 rounded skeleton-shimmer" />
              <div className="h-3 flex-1 rounded skeleton-shimmer" />
              <div className="h-6 w-20 rounded skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>

      {/* Cancel Action */}
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="h-11 px-5 rounded-[10px] border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-[#0F172A] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <XCircle className="h-4 w-4 text-[#475569]" />
          <span>Batalkan Pencarian</span>
        </button>
      </div>
    </div>
  );
};
