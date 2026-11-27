import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Headphones,
  Luggage,
  Pencil,
  Plane,
  RefreshCw,
  SearchX,
  Tag,
  WifiOff,
} from 'lucide-react';
import type {
  ErrorCause,
  FlightItem,
  SearchQuery,
  SearchResultPayload,
  SearchStatus,
  SortOption,
} from '../../types/flight';
import {
  formatCurrency,
  formatDuration,
  formatPassengerSummary,
  formatShortDate,
} from '../../utils/formatters';
import { applyPromoPrice } from '../../utils/promoEligibility';

interface ResultsPageProps {
  query: SearchQuery;
  status: Extract<SearchStatus, 'Success' | 'Empty' | 'Error' | 'Timeout'>;
  result: SearchResultPayload | null;
  errorCause: ErrorCause | null;
  errorMessage: string | null;
  onRetry: () => void;
  onEditSearch: () => void;
  onOpenHelp: () => void;
}

function sortFlights(flights: FlightItem[], sortBy: SortOption): FlightItem[] {
  const copy = [...flights];
  if (sortBy === 'cheapest') {
    return copy.sort((a, b) => a.price - b.price);
  }
  if (sortBy === 'earliest') {
    return copy.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
  }
  return copy.sort((a, b) => a.durationMinutes - b.durationMinutes);
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  query,
  status,
  result,
  errorCause,
  errorMessage,
  onRetry,
  onEditSearch,
  onOpenHelp,
}) => {
  const [activeLeg, setActiveLeg] = useState<'outbound' | 'inbound'>('outbound');
  const [sortBy, setSortBy] = useState<SortOption>('cheapest');
  const [selectedOutboundId, setSelectedOutboundId] = useState<string | null>(null);
  const [selectedInboundId, setSelectedInboundId] = useState<string | null>(null);

  const isRoundTrip = query.tripType === 'round-trip';

  const currentFlights = useMemo(() => {
    if (!result) return [];
    const list = activeLeg === 'outbound' ? result.outbound : result.inbound;
    return sortFlights(list, sortBy);
  }, [result, activeLeg, sortBy]);

  const selectedOutbound = result?.outbound.find((f) => f.id === selectedOutboundId) ?? null;
  const selectedInbound = result?.inbound.find((f) => f.id === selectedInboundId) ?? null;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Sticky Search Summary Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-bold text-base text-[#0F172A]">
            <Plane className="h-4 w-4 text-[#00843D] shrink-0" />
            <span>
              {query.origin} {isRoundTrip ? '↔' : '→'} {query.destination}
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[#E6F4EC] text-[#005226]">
              {isRoundTrip ? 'Pulang-Pergi' : 'Sekali Jalan'}
            </span>
          </div>
          <p className="text-xs text-[#475569] mt-1">
            {formatShortDate(query.departureDate)}
            {isRoundTrip ? ` – ${formatShortDate(query.returnDate)}` : ''} ·{' '}
            {formatPassengerSummary(query.passengers)}
            {query.promoCode.trim() ? ` · Promo: ${query.promoCode.trim()}` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={onEditSearch}
          className="h-10 px-4 rounded-[10px] border border-[#00843D] text-[#00843D] hover:bg-[#E6F4EC] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Ubah Pencarian</span>
        </button>
      </div>

      {/* MOMENT OF TRUTH — STATE 1: ERROR / TIMEOUT */}
      {(status === 'Error' || status === 'Timeout') && (
        <div
          role="alert"
          aria-live="assertive"
          className="bg-white border border-[#FECACA] rounded-2xl p-6 sm:p-8 text-center shadow-xs space-y-5"
        >
          <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
            {errorCause === 'offline' ? (
              <WifiOff className="h-7 w-7" />
            ) : errorCause === 'timeout' || status === 'Timeout' ? (
              <Clock className="h-7 w-7" />
            ) : (
              <AlertCircle className="h-7 w-7" />
            )}
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEE2E2] text-[#DC2626] text-xs font-semibold">
              <AlertCircle className="h-3.5 w-3.5" />
              {errorCause === 'offline'
                ? 'Status: Koneksi Terputus'
                : status === 'Timeout' || errorCause === 'timeout'
                  ? 'Status: Batas Waktu Habis (Timeout)'
                  : 'Status: Terjadi Kendala'}
            </span>
            <h2 className="text-xl font-bold text-[#0F172A]">
              {errorCause === 'offline'
                ? 'Koneksi Internet Terputus'
                : status === 'Timeout' || errorCause === 'timeout'
                  ? 'Pencarian Melebihi Batas Waktu'
                  : 'Pencarian Gagal Diproses'}
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              {errorMessage ??
                'Terjadi kendala saat memuat jadwal penerbangan. Data pencarian Anda tetap tersimpan.'}
            </p>
          </div>

          {/* Actionable Recovery Tips (UX-02 & UX-03) */}
          <div className="max-w-md mx-auto text-left bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 text-xs text-[#475569] space-y-1.5">
            <div className="font-semibold text-[#0F172A] text-sm mb-1">
              Langkah yang dapat Anda lakukan:
            </div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Pastikan koneksi Wi-Fi atau data seluler perangkat Anda stabil.</li>
              <li>
                Tekan <strong>Coba Lagi</strong> untuk memuat ulang pencarian tanpa mengisi data
                ulang.
              </li>
              <li>
                Atau tekan <strong>Ubah Pencarian</strong> untuk memeriksa tanggal maupun rute
                pilihan.
              </li>
            </ul>
          </div>

          {/* Recovery Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRetry}
              className="w-full sm:w-auto h-12 px-6 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Coba Lagi</span>
            </button>
            <button
              type="button"
              onClick={onEditSearch}
              className="w-full sm:w-auto h-12 px-6 rounded-[10px] border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-[#0F172A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Pencil className="h-4 w-4" />
              <span>Ubah Pencarian</span>
            </button>
          </div>

          <div className="pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onOpenHelp}
              className="text-sm font-semibold text-[#00843D] hover:underline inline-flex items-center gap-1.5"
            >
              <Headphones className="h-4 w-4" />
              <span>Masih terkendala? Hubungi Bantuan / Customer Service</span>
            </button>
          </div>
        </div>
      )}

      {/* MOMENT OF TRUTH — STATE 2: EMPTY RESULT */}
      {status === 'Empty' && (
        <div
          role="status"
          aria-live="polite"
          className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 text-center shadow-xs space-y-5"
        >
          <div className="mx-auto h-14 w-14 rounded-2xl bg-[#F1F5F9] text-[#475569] flex items-center justify-center">
            <SearchX className="h-7 w-7" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F5F9] text-[#475569] text-xs font-semibold">
              <SearchX className="h-3.5 w-3.5" />
              Status: Jadwal Tidak Ditemukan
            </span>
            <h2 className="text-xl font-bold text-[#0F172A]">
              Jadwal Penerbangan Tidak Tersedia
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Tidak ada jadwal penerbangan tersedia untuk rute{' '}
              <strong>
                {query.origin} – {query.destination}
              </strong>{' '}
              pada tanggal yang Anda pilih. Coba ubah tanggal keberangkatan, tanggal kembali, atau
              rute alternatif.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onEditSearch}
              className="w-full sm:w-auto h-12 px-6 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Pencil className="h-4 w-4" />
              <span>Ubah Pencarian</span>
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="w-full sm:w-auto h-12 px-6 rounded-[10px] border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-[#0F172A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Coba Lagi</span>
            </button>
          </div>
        </div>
      )}

      {/* MOMENT OF TRUTH — STATE 3: SUCCESS */}
      {status === 'Success' && result && (
        <div className="space-y-4">
          {/* Status Success Badge */}
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between flex-wrap gap-2 bg-[#DCFCE7] border border-[#16A34A]/30 text-[#14532D] px-4 py-2.5 rounded-xl text-sm"
          >
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
              <span>
                Pencarian berhasil — ditemukan {currentFlights.length} pilihan penerbangan.
              </span>
            </div>
          </div>

          {/* Promo Evaluation Banner (UX-06) */}
          {result.promoEvaluation.hasPromoInput && (
            <div
              role="status"
              className={`rounded-xl p-3.5 border flex items-start gap-2.5 text-sm ${
                result.promoEvaluation.eligible
                  ? 'bg-[#E6F4EC] border-[#00843D]/30 text-[#005226]'
                  : 'bg-[#FEF3C7] border-[#F59E0B]/40 text-[#92400E]'
              }`}
            >
              {result.promoEvaluation.eligible ? (
                <Tag className="h-4 w-4 shrink-0 mt-0.5 text-[#00843D]" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#D97706]" />
              )}
              <div>
                {result.promoEvaluation.eligible && result.promoEvaluation.promo ? (
                  <>
                    <strong>Promo {result.promoEvaluation.code} diterapkan:</strong>{' '}
                    {result.promoEvaluation.promo.subtitle}.
                  </>
                ) : (
                  <>
                    <strong>Promo tidak dapat diterapkan:</strong>{' '}
                    {result.promoEvaluation.reason}
                  </>
                )}
              </div>
            </div>
          )}

          {/* Round-Trip Step Tabs */}
          {isRoundTrip && (
            <div className="grid grid-cols-2 gap-2 p-1 bg-white border border-[#E2E8F0] rounded-xl">
              <button
                type="button"
                onClick={() => setActiveLeg('outbound')}
                className={`py-2.5 px-3 rounded-lg text-left transition-colors ${
                  activeLeg === 'outbound'
                    ? 'bg-[#E6F4EC] text-[#005226] font-semibold'
                    : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="text-xs opacity-80">1. Penerbangan Berangkat</div>
                <div className="text-sm font-bold">
                  {query.origin} → {query.destination}
                </div>
                <div className="text-xs mt-0.5">
                  {selectedOutbound
                    ? `Terpilih: ${selectedOutbound.flightNumber} (${selectedOutbound.departureTime})`
                    : formatShortDate(query.departureDate)}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setActiveLeg('inbound')}
                className={`py-2.5 px-3 rounded-lg text-left transition-colors ${
                  activeLeg === 'inbound'
                    ? 'bg-[#E6F4EC] text-[#005226] font-semibold'
                    : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="text-xs opacity-80">2. Penerbangan Pulang</div>
                <div className="text-sm font-bold">
                  {query.destination} → {query.origin}
                </div>
                <div className="text-xs mt-0.5">
                  {selectedInbound
                    ? `Terpilih: ${selectedInbound.flightNumber} (${selectedInbound.departureTime})`
                    : formatShortDate(query.returnDate)}
                </div>
              </button>
            </div>
          )}

          {/* Sort Controls */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Urutkan:</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { id: 'cheapest' as const, label: 'Harga Termurah' },
                { id: 'earliest' as const, label: 'Berangkat Paling Awal' },
                { id: 'shortest' as const, label: 'Durasi Tersingkat' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    sortBy === opt.id
                      ? 'bg-[#00843D] text-white border-[#00843D]'
                      : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#00843D]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Flight Cards */}
          <div className="space-y-3">
            {currentFlights.map((flight) => {
              const finalPrice = applyPromoPrice(flight.price, result.promoEvaluation);
              const hasDiscount = finalPrice < flight.price;
              const isSelected =
                activeLeg === 'outbound'
                  ? selectedOutboundId === flight.id
                  : selectedInboundId === flight.id;

              return (
                <article
                  key={flight.id}
                  className={`bg-white rounded-xl p-4 sm:p-5 border transition-all ${
                    isSelected
                      ? 'border-2 border-[#00843D] bg-[#E6F4EC]/25 shadow-sm'
                      : 'border-[#E2E8F0] hover:border-[#00843D]/60 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#E6F4EC] text-[#005226]">
                        Citilink · {flight.flightNumber}
                      </span>
                      <span className="text-xs text-[#475569]">{flight.aircraft}</span>
                    </div>
                    <span className="text-xs text-[#475569] inline-flex items-center gap-1">
                      <Luggage className="h-3.5 w-3.5 text-[#00843D]" />
                      Bagasi {flight.baggageKg} kg
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="text-xl font-bold text-[#0F172A]">
                          {flight.departureTime}
                        </div>
                        <div className="text-xs font-semibold text-[#475569]">{flight.origin}</div>
                      </div>

                      <div className="flex-1 min-w-[90px] text-center">
                        <div className="text-[11px] text-[#475569]">
                          {formatDuration(flight.durationMinutes)}
                        </div>
                        <div className="my-1 border-t border-dashed border-[#94A3B8] relative">
                          <span className="sr-only">Langsung</span>
                        </div>
                        <div className="text-[11px] font-medium text-[#00843D]">Langsung</div>
                      </div>

                      <div>
                        <div className="text-xl font-bold text-[#0F172A]">
                          {flight.arrivalTime}
                        </div>
                        <div className="text-xs font-semibold text-[#475569]">
                          {flight.destination}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]">
                      <div className="sm:text-right">
                        {hasDiscount && (
                          <div className="text-xs text-[#94A3B8] line-through">
                            {formatCurrency(flight.price)}
                          </div>
                        )}
                        <div className="text-lg font-bold text-[#00843D]">
                          {formatCurrency(finalPrice)}
                        </div>
                        <div className="text-[11px] text-[#475569]">
                          /orang · Sisa {flight.seatsLeft} kursi
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (activeLeg === 'outbound') {
                            setSelectedOutboundId(flight.id);
                            if (isRoundTrip) setActiveLeg('inbound');
                          } else {
                            setSelectedInboundId(flight.id);
                          }
                        }}
                        className={`h-10 px-5 rounded-[10px] text-sm font-semibold transition-colors ${
                          isSelected
                            ? 'bg-[#005226] text-white'
                            : 'bg-[#00843D] hover:bg-[#006B31] text-white'
                        }`}
                      >
                        {isSelected ? 'Dipilih' : 'Pilih'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Round-Trip Selection Summary Banner */}
          {selectedOutbound && (!isRoundTrip || selectedInbound) && (
            <div className="bg-[#0F172A] text-white rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-white/75">
                  Ringkasan Jadwal Terpilih (Tahap Pencarian Selesai)
                </div>
                <div className="text-sm font-semibold mt-0.5">
                  Berangkat: {selectedOutbound.flightNumber} ({selectedOutbound.departureTime})
                  {selectedInbound
                    ? ` · Pulang: ${selectedInbound.flightNumber} (${selectedInbound.departureTime})`
                    : ''}
                </div>
                <div className="text-xs text-white/70 mt-1">
                  Catatan ruang lingkup: Proses pembayaran dan penerbitan e-ticket berada di luar
                  ruang lingkup PRD v1.0.
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/75">Estimasi Total /org</div>
                <div className="text-lg font-bold text-[#4ADE80]">
                  {formatCurrency(
                    applyPromoPrice(selectedOutbound.price, result.promoEvaluation) +
                      (selectedInbound
                        ? applyPromoPrice(selectedInbound.price, result.promoEvaluation)
                        : 0)
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
