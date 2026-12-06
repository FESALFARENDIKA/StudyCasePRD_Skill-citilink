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
  Scale,
  SearchX,
  Tag,
  WifiOff,
  CreditCard,
} from 'lucide-react';
import type {
  ErrorCause,
  FlightItem,
  SearchQuery,
  SearchResultPayload,
  SearchStatus,
  SortOption,
  ViewMode,
} from '../../types/flight';
import {
  formatCurrency,
  formatDuration,
  formatPassengerSummary,
  formatShortDate,
} from '../../utils/formatters';
import { applyPromoPrice } from '../../utils/promoEligibility';
import { calculateBookingTotals } from '../../utils/booking';
import { DatePriceStrip } from './DatePriceStrip';
import { CompareFlightsModal } from './CompareFlightsModal';

interface ResultsPageProps {
  query: SearchQuery;
  status: Extract<SearchStatus, 'Success' | 'Empty' | 'Error' | 'Timeout'>;
  result: SearchResultPayload | null;
  errorCause: ErrorCause | null;
  errorMessage: string | null;
  viewMode: ViewMode;
  onRetry: () => void;
  onEditSearch: () => void;
  onOpenHelp: () => void;
  onQuickChangeDate: (newDepartureDate: string) => void;
  onProceedToCheckout: (outbound: FlightItem, inbound: FlightItem | null) => void;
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
  viewMode,
  onRetry,
  onEditSearch,
  onOpenHelp,
  onQuickChangeDate,
  onProceedToCheckout,
}) => {
  const [activeLeg, setActiveLeg] = useState<'outbound' | 'inbound'>('outbound');
  const [sortBy, setSortBy] = useState<SortOption>('cheapest');
  const [selectedOutboundId, setSelectedOutboundId] = useState<string | null>(null);
  const [selectedInboundId, setSelectedInboundId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const isRoundTrip = query.tripType === 'round-trip';

  const currentFlights = useMemo(() => {
    if (!result) return [];
    const list = activeLeg === 'outbound' ? result.outbound : result.inbound;
    return sortFlights(list, sortBy);
  }, [result, activeLeg, sortBy]);

  const compareFlights = useMemo(
    () => currentFlights.filter((f) => compareIds.includes(f.id)),
    [currentFlights, compareIds]
  );

  const selectedOutbound = result?.outbound.find((f) => f.id === selectedOutboundId) ?? null;
  const selectedInbound = result?.inbound.find((f) => f.id === selectedInboundId) ?? null;

  const isReadyToCheckout =
    Boolean(selectedOutbound) && (!isRoundTrip || Boolean(selectedInbound));

  const totals =
    result && selectedOutbound
      ? calculateBookingTotals(
          selectedOutbound,
          isRoundTrip ? selectedInbound : null,
          query.passengers,
          result.promoEvaluation
        )
      : null;

  const toggleCompare = (flightId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(flightId)) {
        return prev.filter((id) => id !== flightId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), flightId];
      }
      return [...prev, flightId];
    });
  };

  const handleLegSwitch = (leg: 'outbound' | 'inbound') => {
    setActiveLeg(leg);
    setCompareIds([]);
    setCompareOpen(false);
  };

  const sortControls = (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
        <ArrowUpDown className="h-3.5 w-3.5" />
        <span>Urutkan Jadwal:</span>
      </div>
      <div className="flex items-center gap-1.5 flex-wrap">
        {[
          { id: 'cheapest' as const, label: 'Termurah' },
          { id: 'earliest' as const, label: 'Paling Awal' },
          { id: 'shortest' as const, label: 'Tersingkat' },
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
  );

  const promoBanner = result?.promoEvaluation.hasPromoInput && (
    <div
      role="status"
      className={`rounded-xl p-3 border flex items-start gap-2 text-xs sm:text-sm ${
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
            <strong>Promo tidak dapat diterapkan:</strong> {result.promoEvaluation.reason}
          </>
        )}
      </div>
    </div>
  );

  const checkoutSummaryCard = isReadyToCheckout && selectedOutbound && totals && (
    <div className="bg-[#0F172A] text-white rounded-2xl p-4 space-y-3 shadow-md">
      <div>
        <div className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">
          Jadwal Dipilih
        </div>
        <div className="text-xs sm:text-sm font-semibold mt-1 space-y-0.5">
          <div>
            Berangkat: {selectedOutbound.flightNumber} ({selectedOutbound.departureTime} –{' '}
            {selectedOutbound.arrivalTime})
          </div>
          {isRoundTrip && selectedInbound && (
            <div>
              Pulang: {selectedInbound.flightNumber} ({selectedInbound.departureTime} –{' '}
              {selectedInbound.arrivalTime})
            </div>
          )}
        </div>
      </div>

      <div className="pt-2 border-t border-white/15 flex items-center justify-between gap-2">
        <div>
          <div className="text-[11px] text-white/75">
            Total ({totals.payingSeats} kursi berbayar)
          </div>
          <div className="text-lg font-bold text-[#4ADE80]">
            {formatCurrency(totals.totalPrice)}
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onProceedToCheckout(selectedOutbound, isRoundTrip ? selectedInbound : null)
          }
          className="h-10 px-4 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          <CreditCard className="h-4 w-4" />
          <span>Lanjut ke Pembayaran</span>
        </button>
      </div>
    </div>
  );

  const flightCardsList = (
    <div className="space-y-3">
      {currentFlights.map((flight) => {
        const finalPrice = result
          ? applyPromoPrice(flight.price, result.promoEvaluation)
          : flight.price;
        const hasDiscount = finalPrice < flight.price;
        const isSelected =
          activeLeg === 'outbound'
            ? selectedOutboundId === flight.id
            : selectedInboundId === flight.id;
        const isCompared = compareIds.includes(flight.id);

        return (
          <article
            key={flight.id}
            className={`bg-white rounded-xl p-3.5 sm:p-4 border transition-all ${
              isSelected
                ? 'border-2 border-[#00843D] bg-[#E6F4EC]/25 shadow-sm'
                : 'border-[#E2E8F0] hover:border-[#00843D]/60 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E6F4EC] text-[#005226]">
                  Citilink · {flight.flightNumber}
                </span>
                <span className="text-[11px] text-[#475569] truncate">{flight.aircraft}</span>
              </div>
              <span className="text-[11px] text-[#475569] inline-flex items-center gap-1 shrink-0">
                <Luggage className="h-3.5 w-3.5 text-[#00843D]" />
                {flight.baggageKg} kg
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-lg font-bold text-[#0F172A]">{flight.departureTime}</div>
                <div className="text-[11px] font-semibold text-[#475569]">{flight.origin}</div>
              </div>

              <div className="flex-1 text-center">
                <div className="text-[11px] text-[#475569]">
                  {formatDuration(flight.durationMinutes)}
                </div>
                <div className="my-1 border-t border-dashed border-[#94A3B8]" />
                <div className="text-[11px] font-medium text-[#00843D]">Langsung</div>
              </div>

              <div className="text-right">
                <div className="text-lg font-bold text-[#0F172A]">{flight.arrivalTime}</div>
                <div className="text-[11px] font-semibold text-[#475569]">{flight.destination}</div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-[#E2E8F0]">
              <div>
                {hasDiscount && (
                  <div className="text-[11px] text-[#94A3B8] line-through">
                    {formatCurrency(flight.price)}
                  </div>
                )}
                <div className="text-base font-bold text-[#00843D]">
                  {formatCurrency(finalPrice)}
                </div>
                <div className="text-[11px] text-[#475569]">
                  /org · Sisa {flight.seatsLeft} kursi
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCompare(flight.id)}
                  aria-pressed={isCompared}
                  className={`h-9 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                    isCompared
                      ? 'bg-[#E0F2FE] border-[#0284C7] text-[#075985]'
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#0284C7]'
                  }`}
                >
                  <Scale className="h-3.5 w-3.5" />
                  <span>{isCompared ? 'Dibandingkan' : 'Bandingkan'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (activeLeg === 'outbound') {
                      setSelectedOutboundId(flight.id);
                      if (isRoundTrip && !selectedInboundId) {
                        handleLegSwitch('inbound');
                      }
                    } else {
                      setSelectedInboundId(flight.id);
                    }
                  }}
                  className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors ${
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
  );

  return (
    <div className={viewMode === 'desktop' ? 'max-w-6xl mx-auto space-y-4' : 'space-y-4'}>
      {/* Sticky Search Summary Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-bold text-sm sm:text-base text-[#0F172A]">
            <Plane className="h-4 w-4 text-[#00843D] shrink-0" />
            <span>
              {query.origin} {isRoundTrip ? '↔' : '→'} {query.destination}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#E6F4EC] text-[#005226]">
              {isRoundTrip ? 'PP' : 'Sekali Jalan'}
            </span>
          </div>
          <p className="text-xs text-[#475569] mt-0.5">
            {formatShortDate(query.departureDate)}
            {isRoundTrip ? ` – ${formatShortDate(query.returnDate)}` : ''} ·{' '}
            {formatPassengerSummary(query.passengers)}
          </p>
        </div>

        <button
          type="button"
          onClick={onEditSearch}
          className="h-9 px-3.5 rounded-[10px] border border-[#00843D] text-[#00843D] hover:bg-[#E6F4EC] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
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
          className="bg-white border border-[#FECACA] rounded-2xl p-5 sm:p-8 text-center shadow-xs space-y-4"
        >
          <div className="mx-auto h-12 w-12 rounded-2xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
            {errorCause === 'offline' ? (
              <WifiOff className="h-6 w-6" />
            ) : errorCause === 'timeout' || status === 'Timeout' ? (
              <Clock className="h-6 w-6" />
            ) : (
              <AlertCircle className="h-6 w-6" />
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
            <h2 className="text-lg font-bold text-[#0F172A]">
              {errorCause === 'offline'
                ? 'Koneksi Internet Terputus'
                : status === 'Timeout' || errorCause === 'timeout'
                  ? 'Pencarian Melebihi Batas Waktu'
                  : 'Pencarian Gagal Diproses'}
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {errorMessage ??
                'Terjadi kendala saat memuat jadwal penerbangan. Data pencarian Anda tetap tersimpan.'}
            </p>
          </div>

          <div className="max-w-md mx-auto text-left bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 text-xs text-[#475569] space-y-1">
            <div className="font-semibold text-[#0F172A]">Langkah yang dapat dilakukan:</div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Pastikan koneksi Wi-Fi atau data seluler Anda stabil.</li>
              <li>Tekan <strong>Coba Lagi</strong> tanpa mengisi data ulang.</li>
              <li>Atau tekan <strong>Ubah Pencarian</strong> untuk mengganti tanggal/rute.</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onRetry}
              className="w-full sm:w-auto h-11 px-5 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Coba Lagi</span>
            </button>
            <button
              type="button"
              onClick={onEditSearch}
              className="w-full sm:w-auto h-11 px-5 rounded-[10px] border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-[#0F172A] text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Pencil className="h-4 w-4" />
              <span>Ubah Pencarian</span>
            </button>
          </div>

          <div className="pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onOpenHelp}
              className="text-xs sm:text-sm font-semibold text-[#00843D] hover:underline inline-flex items-center gap-1.5"
            >
              <Headphones className="h-4 w-4" />
              <span>Masih terkendala? Hubungi Bantuan / Customer Service</span>
            </button>
          </div>
        </div>
      )}

      {/* MOMENT OF TRUTH — STATE 2: EMPTY RESULT (+ DatePriceStrip 1-click shift) */}
      {status === 'Empty' && (
        <div className="space-y-4">
          <DatePriceStrip
            selectedDate={query.departureDate}
            origin={query.origin}
            destination={query.destination}
            onSelectDate={onQuickChangeDate}
          />
          <div
            role="status"
            aria-live="polite"
            className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center shadow-xs space-y-4"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#F1F5F9] text-[#475569] flex items-center justify-center">
              <SearchX className="h-6 w-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F5F9] text-[#475569] text-xs font-semibold">
                <SearchX className="h-3.5 w-3.5" />
                Status: Jadwal Tidak Ditemukan
              </span>
              <h2 className="text-lg font-bold text-[#0F172A]">
                Jadwal Penerbangan Tidak Tersedia
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Tidak ada jadwal tersedia untuk{' '}
                <strong>
                  {query.origin} – {query.destination}
                </strong>{' '}
                pada tanggal ini. Pilih tanggal lain pada bar di atas atau ubah pencarian.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onEditSearch}
                className="w-full sm:w-auto h-11 px-5 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Pencil className="h-4 w-4" />
                <span>Ubah Pencarian</span>
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="w-full sm:w-auto h-11 px-5 rounded-[10px] border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-[#0F172A] text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Coba Lagi</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOMENT OF TRUTH — STATE 3: SUCCESS */}
      {status === 'Success' && result && (
        <div
          className={
            viewMode === 'desktop'
              ? 'grid grid-cols-[290px_1fr] gap-5 items-start'
              : 'space-y-3.5'
          }
        >
          {/* Desktop Left Sidebar */}
          {viewMode === 'desktop' && (
            <aside className="space-y-4 sticky top-20">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-4 shadow-xs">
                {sortControls}
                {promoBanner}
              </div>
              {checkoutSummaryCard}
            </aside>
          )}

          {/* Main Results Area */}
          <div className="space-y-3.5 min-w-0">
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between gap-2 bg-[#DCFCE7] border border-[#16A34A]/30 text-[#14532D] px-3.5 py-2 rounded-xl text-xs sm:text-sm"
            >
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
                <span>Ditemukan {currentFlights.length} jadwal penerbangan Citilink.</span>
              </div>
            </div>

            {/* Fitur 2b: Date Price Strip (±3 hari) */}
            <DatePriceStrip
              selectedDate={query.departureDate}
              origin={query.origin}
              destination={query.destination}
              onSelectDate={onQuickChangeDate}
            />

            {viewMode === 'mobile' && promoBanner}

            {/* Round-Trip Step Tabs */}
            {isRoundTrip && (
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-white border border-[#E2E8F0] rounded-xl">
                <button
                  type="button"
                  onClick={() => handleLegSwitch('outbound')}
                  className={`py-2 px-2.5 rounded-lg text-left transition-colors ${
                    activeLeg === 'outbound'
                      ? 'bg-[#E6F4EC] text-[#005226] font-semibold'
                      : 'text-[#475569] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="text-[11px] opacity-80">1. Berangkat</div>
                  <div className="text-xs font-bold">
                    {query.origin} → {query.destination}
                  </div>
                  <div className="text-[11px] truncate">
                    {selectedOutbound
                      ? `${selectedOutbound.flightNumber} (${selectedOutbound.departureTime})`
                      : formatShortDate(query.departureDate)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleLegSwitch('inbound')}
                  className={`py-2 px-2.5 rounded-lg text-left transition-colors ${
                    activeLeg === 'inbound'
                      ? 'bg-[#E6F4EC] text-[#005226] font-semibold'
                      : 'text-[#475569] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="text-[11px] opacity-80">2. Pulang</div>
                  <div className="text-xs font-bold">
                    {query.destination} → {query.origin}
                  </div>
                  <div className="text-[11px] truncate">
                    {selectedInbound
                      ? `${selectedInbound.flightNumber} (${selectedInbound.departureTime})`
                      : formatShortDate(query.returnDate)}
                  </div>
                </button>
              </div>
            )}

            {viewMode === 'mobile' && sortControls}

            {/* Fitur 5: Compare Flights Bar */}
            {compareFlights.length > 0 && (
              <div className="bg-[#E0F2FE] border border-[#0284C7]/35 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#075985]">
                  {compareFlights.length} jadwal dipilih untuk dibandingkan
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCompareIds([])}
                    className="text-[#475569] hover:underline font-medium"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    disabled={compareFlights.length < 2}
                    onClick={() => setCompareOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white font-semibold"
                  >
                    {compareFlights.length < 2
                      ? 'Pilih min. 2'
                      : `Bandingkan (${compareFlights.length})`}
                  </button>
                </div>
              </div>
            )}

            {flightCardsList}

            {viewMode === 'mobile' && checkoutSummaryCard}
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {result && (
        <CompareFlightsModal
          isOpen={compareOpen}
          legLabel={
            activeLeg === 'outbound'
              ? `Berangkat (${query.origin} → ${query.destination})`
              : `Pulang (${query.destination} → ${query.origin})`
          }
          flights={compareFlights}
          promoEvaluation={result.promoEvaluation}
          onSelectFlight={(id) => {
            if (activeLeg === 'outbound') {
              setSelectedOutboundId(id);
              if (isRoundTrip && !selectedInboundId) {
                handleLegSwitch('inbound');
              }
            } else {
              setSelectedInboundId(id);
            }
          }}
          onClose={() => setCompareOpen(false)}
        />
      )}
    </div>
  );
};
