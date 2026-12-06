import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  Users,
  Tag,
  Search,
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  ChevronRight,
  Info,
  History,
  AlertTriangle,
  Trash2,
} from 'lucide-react';
import type { SearchQuery, ValidationErrors, ViewMode } from '../../types/flight';
import { AIRPORTS, PROMOS } from '../../services/mockData';
import { evaluatePromo } from '../../utils/promoEligibility';
import {
  formatPassengerSummary,
  formatShortDate,
} from '../../utils/formatters';
import { AirportPickerModal } from './AirportPickerModal';
import { RoundTripCalendarModal } from './RoundTripCalendarModal';

interface SearchFormPageProps {
  query: SearchQuery;
  errors: ValidationErrors;
  isSubmitting: boolean;
  viewMode: ViewMode;
  recentSearches: SearchQuery[];
  onChangeQuery: (updater: (prev: SearchQuery) => SearchQuery) => void;
  onClearFieldError: (field: keyof ValidationErrors) => void;
  onSwapRoute: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onOpenPromoTab: () => void;
  onApplyRecentSearch: (q: SearchQuery) => void;
  onClearRecentSearches: () => void;
}

export const SearchFormPage: React.FC<SearchFormPageProps> = ({
  query,
  errors,
  isSubmitting,
  viewMode,
  recentSearches,
  onChangeQuery,
  onClearFieldError,
  onSwapRoute,
  onSubmit,
  onOpenPromoTab,
  onApplyRecentSearch,
  onClearRecentSearches,
}) => {
  const [passengerOpen, setPassengerOpen] = useState(false);
  const [airportModal, setAirportModal] = useState<'origin' | 'destination' | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const originAirport = AIRPORTS.find((a) => a.code === query.origin);
  const destAirport = AIRPORTS.find((a) => a.code === query.destination);

  const isRoundTrip = query.tripType === 'round-trip';
  const isReturnMissing = isRoundTrip && !query.returnDate;

  // Fitur 4: Cek kelayakan promo secara real-time sebelum pencarian dijalankan
  const livePromoEval = useMemo(() => evaluatePromo(query, PROMOS), [query]);

  const updatePassenger = (key: 'adult' | 'child' | 'infant', delta: number) => {
    onClearFieldError('passengers');
    onChangeQuery((prev) => {
      const next = { ...prev.passengers };
      if (key === 'adult') {
        next.adult = Math.max(1, Math.min(7, next.adult + delta));
        if (next.infant > next.adult) next.infant = next.adult;
      } else if (key === 'child') {
        next.child = Math.max(0, Math.min(6, next.child + delta));
      } else {
        next.infant = Math.max(0, Math.min(next.adult, next.infant + delta));
      }
      return { ...prev, passengers: next };
    });
  };

  return (
    <div className={viewMode === 'desktop' ? 'max-w-5xl mx-auto space-y-5' : 'space-y-4'}>
      {/* Intro Heading */}
      <div>
        <h1
          className={`font-bold text-[#0F172A] tracking-tight ${
            viewMode === 'desktop' ? 'text-2xl' : 'text-xl'
          }`}
        >
          Cari Penerbangan Citilink
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] mt-1">
          Isi rute dan tanggal perjalanan Anda. Sistem memastikan seluruh data lengkap sebelum
          memulai pencarian.
        </p>
      </div>

      {/* Fitur 3b: Riwayat Pencarian Terakhir */}
      {recentSearches.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-2 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <History className="h-3.5 w-3.5 text-[#00843D]" />
              <span>Pencarian Terakhir</span>
            </span>
            <button
              type="button"
              onClick={onClearRecentSearches}
              className="text-[11px] font-medium text-[#64748B] hover:text-[#DC2626] inline-flex items-center gap-1"
            >
              <Trash2 className="h-3 w-3" />
              <span>Hapus</span>
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {recentSearches.map((item, idx) => (
              <button
                key={`${item.origin}-${item.destination}-${item.departureDate}-${idx}`}
                type="button"
                onClick={() => onApplyRecentSearch(item)}
                className="shrink-0 text-left px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#00843D] hover:bg-[#E6F4EC]/50 transition-colors"
              >
                <div className="text-xs font-bold text-[#0F172A]">
                  {item.origin} {item.tripType === 'round-trip' ? '↔' : '→'} {item.destination}
                </div>
                <div className="text-[11px] text-[#475569]">
                  {formatShortDate(item.departureDate)}
                  {item.tripType === 'round-trip' && item.returnDate
                    ? ` – ${formatShortDate(item.returnDate)}`
                    : ''}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Search Form Card */}
      <form
        onSubmit={onSubmit}
        noValidate
        className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.06)] space-y-4"
      >
        {/* Trip Type Segmented Toggle */}
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#475569] mb-1.5">
            Jenis Perjalanan
          </span>
          <div
            role="radiogroup"
            aria-label="Jenis perjalanan"
            className="grid grid-cols-2 gap-2 p-1 bg-[#F1F5F9] rounded-xl"
          >
            <button
              type="button"
              role="radio"
              aria-checked={!isRoundTrip}
              onClick={() => {
                onClearFieldError('returnDate');
                onChangeQuery((prev) => ({ ...prev, tripType: 'one-way' }));
              }}
              className={`h-10 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                !isRoundTrip
                  ? 'bg-white text-[#00843D] shadow-xs border border-[#E2E8F0]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Sekali Jalan
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={isRoundTrip}
              onClick={() => {
                onChangeQuery((prev) => ({ ...prev, tripType: 'round-trip' }));
              }}
              className={`h-10 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                isRoundTrip
                  ? 'bg-white text-[#00843D] shadow-xs border border-[#E2E8F0]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Pulang-Pergi (PP)
            </button>
          </div>
        </div>

        {/* Fitur 3a: Route Section using Searchable Airport Picker */}
        <div
          className={`grid gap-2.5 items-start ${
            viewMode === 'desktop' ? 'grid-cols-[1fr_auto_1fr]' : 'grid-cols-1'
          }`}
        >
          {/* Origin Picker Trigger */}
          <div>
            <span className="block text-xs font-medium text-[#0F172A] mb-1">
              Kota / Bandara Asal <span className="text-[#DC2626]">*</span>
            </span>
            <button
              type="button"
              onClick={() => setAirportModal('origin')}
              aria-invalid={Boolean(errors.origin)}
              className={`w-full px-3.5 py-2.5 rounded-[10px] text-left bg-white border flex items-center justify-between gap-2 transition-colors ${
                errors.origin
                  ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                  : 'border-[#E2E8F0] hover:border-[#00843D]'
              }`}
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0F172A] truncate">
                  {originAirport ? `${originAirport.city} (${originAirport.code})` : 'Pilih kota asal'}
                </div>
                <div className="text-[11px] text-[#475569] truncate">
                  {originAirport ? originAirport.name : 'Ketuk untuk mencari bandara'}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#64748B] shrink-0" />
            </button>
            {errors.origin && (
              <p
                role="alert"
                className="mt-1 flex items-start gap-1 text-xs text-[#DC2626]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{errors.origin}</span>
              </p>
            )}
          </div>

          {/* Swap Button */}
          <div className={`flex justify-center ${viewMode === 'desktop' ? 'pt-6' : 'py-0.5'}`}>
            <button
              type="button"
              onClick={onSwapRoute}
              aria-label="Tukar kota asal dan kota tujuan"
              title="Tukar rute"
              className="h-9 w-9 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#E6F4EC] hover:border-[#00843D] text-[#00843D] flex items-center justify-center transition-colors"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          </div>

          {/* Destination Picker Trigger */}
          <div>
            <span className="block text-xs font-medium text-[#0F172A] mb-1">
              Kota / Bandara Tujuan <span className="text-[#DC2626]">*</span>
            </span>
            <button
              type="button"
              onClick={() => setAirportModal('destination')}
              aria-invalid={Boolean(errors.destination)}
              className={`w-full px-3.5 py-2.5 rounded-[10px] text-left bg-white border flex items-center justify-between gap-2 transition-colors ${
                errors.destination
                  ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                  : 'border-[#E2E8F0] hover:border-[#00843D]'
              }`}
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0F172A] truncate">
                  {destAirport ? `${destAirport.city} (${destAirport.code})` : 'Pilih kota tujuan'}
                </div>
                <div className="text-[11px] text-[#475569] truncate">
                  {destAirport ? destAirport.name : 'Ketuk untuk mencari bandara'}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#64748B] shrink-0" />
            </button>
            {errors.destination && (
              <p
                role="alert"
                className="mt-1 flex items-start gap-1 text-xs text-[#DC2626]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{errors.destination}</span>
              </p>
            )}
          </div>
        </div>

        {/* Fitur 2a: Visual Round-Trip Calendar Picker Triggers */}
        <div
          className={`grid gap-3 ${viewMode === 'desktop' ? 'grid-cols-2' : 'grid-cols-2'}`}
        >
          {/* Departure Date */}
          <div>
            <span className="flex items-center gap-1 text-xs font-medium text-[#0F172A] mb-1">
              <Calendar className="h-3.5 w-3.5 text-[#00843D]" />
              <span>
                Berangkat <span className="text-[#DC2626]">*</span>
              </span>
            </span>
            <button
              type="button"
              onClick={() => setCalendarOpen(true)}
              aria-invalid={Boolean(errors.departureDate)}
              className={`w-full px-3 py-2.5 rounded-[10px] text-left bg-white border transition-colors ${
                errors.departureDate
                  ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                  : 'border-[#E2E8F0] hover:border-[#00843D]'
              }`}
            >
              <div className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                {query.departureDate ? formatShortDate(query.departureDate) : 'Pilih tanggal'}
              </div>
              <div className="text-[11px] text-[#475569]">Buka kalender</div>
            </button>
            {errors.departureDate && (
              <p role="alert" className="mt-1 flex items-start gap-1 text-xs text-[#DC2626]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{errors.departureDate}</span>
              </p>
            )}
          </div>

          {/* Return Date */}
          {isRoundTrip ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="flex items-center gap-1 text-xs font-medium text-[#0F172A]">
                  <Calendar className="h-3.5 w-3.5 text-[#00843D]" />
                  <span>
                    Kembali <span className="text-[#DC2626]">*</span>
                  </span>
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#E6F4EC] text-[#005226]">
                  Wajib PP
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCalendarOpen(true)}
                aria-invalid={Boolean(errors.returnDate)}
                className={`w-full px-3 py-2.5 rounded-[10px] text-left bg-white border transition-colors ${
                  errors.returnDate
                    ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                    : 'border-[#E2E8F0] hover:border-[#00843D]'
                }`}
              >
                <div
                  className={`text-xs sm:text-sm font-bold truncate ${
                    query.returnDate ? 'text-[#0F172A]' : 'text-[#D97706]'
                  }`}
                >
                  {query.returnDate ? formatShortDate(query.returnDate) : 'Belum diisi'}
                </div>
                <div className="text-[11px] text-[#475569]">
                  {query.returnDate ? 'Ketuk untuk ubah' : 'Ketuk untuk pilih'}
                </div>
              </button>
              {errors.returnDate && (
                <p
                  role="alert"
                  className="mt-1 flex items-start gap-1 text-xs font-medium text-[#DC2626]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{errors.returnDate}</span>
                </p>
              )}
            </div>
          ) : (
            <div className="flex items-center rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[11px] text-[#475569]">
              <Info className="h-3.5 w-3.5 text-[#64748B] shrink-0 mr-1.5" />
              <span>Mode Sekali Jalan aktif.</span>
            </div>
          )}
        </div>

        {/* Passengers & Promo */}
        <div
          className={`grid gap-3 ${
            viewMode === 'desktop' ? 'grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {/* Passenger Selector */}
          <div>
            <span className="flex items-center gap-1.5 text-xs font-medium text-[#0F172A] mb-1">
              <Users className="h-3.5 w-3.5 text-[#00843D]" />
              <span>Jumlah Penumpang</span>
            </span>
            <button
              type="button"
              onClick={() => setPassengerOpen((prev) => !prev)}
              aria-expanded={passengerOpen}
              className="w-full h-11 px-3.5 rounded-[10px] border border-[#E2E8F0] bg-white text-left text-sm flex items-center justify-between hover:border-[#00843D] transition-colors"
            >
              <span className="truncate font-medium">{formatPassengerSummary(query.passengers)}</span>
              <ChevronRight
                className={`h-4 w-4 text-[#475569] transition-transform ${
                  passengerOpen ? 'rotate-90' : ''
                }`}
              />
            </button>

            {passengerOpen && (
              <div className="mt-2 p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-2.5">
                {[
                  { key: 'adult' as const, label: 'Dewasa', sub: '≥ 12 tahun', min: 1 },
                  { key: 'child' as const, label: 'Anak', sub: '2–11 tahun', min: 0 },
                  { key: 'infant' as const, label: 'Bayi', sub: '< 2 tahun (maks. = Dewasa)', min: 0 },
                ].map((row) => (
                  <div key={row.key} className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-[#0F172A]">{row.label}</div>
                      <div className="text-[11px] text-[#475569]">{row.sub}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updatePassenger(row.key, -1)}
                        disabled={query.passengers[row.key] <= row.min}
                        aria-label={`Kurangi penumpang ${row.label}`}
                        className="h-8 w-8 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-center disabled:opacity-40 hover:border-[#00843D]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold">
                        {query.passengers[row.key]}
                      </span>
                      <button
                        type="button"
                        onClick={() => updatePassenger(row.key, 1)}
                        aria-label={`Tambah penumpang ${row.label}`}
                        className="h-8 w-8 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-center hover:border-[#00843D]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {errors.passengers && (
              <p role="alert" className="mt-1 text-xs text-[#DC2626]">
                {errors.passengers}
              </p>
            )}
          </div>

          {/* Promo Input + Fitur 4: Live Real-Time Promo Check */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="promo-code"
                className="flex items-center gap-1.5 text-xs font-medium text-[#0F172A]"
              >
                <Tag className="h-3.5 w-3.5 text-[#00843D]" />
                <span>Kode Promo (Opsional)</span>
              </label>
              <button
                type="button"
                onClick={onOpenPromoTab}
                className="text-xs font-semibold text-[#00843D] hover:underline"
              >
                Lihat Promo
              </button>
            </div>
            <input
              id="promo-code"
              type="text"
              placeholder="Contoh: PULANGKAMPUNG"
              value={query.promoCode}
              onChange={(e) =>
                onChangeQuery((prev) => ({
                  ...prev,
                  promoCode: e.target.value.toUpperCase(),
                }))
              }
              className="w-full h-11 px-3.5 rounded-[10px] text-sm bg-white border border-[#E2E8F0] focus:border-[#00843D] uppercase placeholder:normal-case"
            />
            {livePromoEval.hasPromoInput && (
              <div
                role="status"
                className={`mt-1.5 px-2.5 py-1.5 rounded-lg text-[11px] flex items-start gap-1.5 border ${
                  livePromoEval.eligible
                    ? 'bg-[#DCFCE7] border-[#16A34A]/30 text-[#14532D]'
                    : 'bg-[#FEF3C7] border-[#F59E0B]/40 text-[#92400E]'
                }`}
              >
                {livePromoEval.eligible ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>
                      <strong>Promo berlaku</strong> untuk rute & tanggal ini (
                      {livePromoEval.promo?.subtitle}).
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5 text-[#D97706] shrink-0 mt-0.5" />
                    <span>{livePromoEval.reason}</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Ringkasan Verifikasi Data Sebelum Pencarian (UX-05) */}
        <div
          className={`rounded-xl p-3 border ${
            isReturnMissing
              ? 'bg-[#FEF3C7]/60 border-[#F59E0B]/40'
              : 'bg-[#E6F4EC]/70 border-[#00843D]/25'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#0F172A]">
              Ringkasan Cek Data
            </span>
            {isReturnMissing ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309]">
                <AlertCircle className="h-3.5 w-3.5" />
                Tanggal kembali belum diisi
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#005226]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Siap dicari
              </span>
            )}
          </div>
          <div className="text-sm text-[#0F172A] font-bold">
            {originAirport ? `${originAirport.city} (${originAirport.code})` : 'Asal belum dipilih'}{' '}
            {isRoundTrip ? '↔' : '→'}{' '}
            {destAirport ? `${destAirport.city} (${destAirport.code})` : 'Tujuan belum dipilih'}
          </div>
          <div className="text-xs text-[#475569] mt-0.5 flex flex-wrap gap-x-2.5 gap-y-0.5">
            <span>Berangkat: {formatShortDate(query.departureDate)}</span>
            {isRoundTrip && (
              <span className={isReturnMissing ? 'font-semibold text-[#B45309]' : ''}>
                Kembali: {query.returnDate ? formatShortDate(query.returnDate) : 'Belum dipilih'}
              </span>
            )}
            <span>{formatPassengerSummary(query.passengers)}</span>
          </div>
        </div>

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-12 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] active:bg-[#005226] disabled:opacity-65 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-xs"
        >
          <Search className="h-4 w-4" />
          <span>{isSubmitting ? 'Mencari...' : 'Temukan Penerbangan'}</span>
        </button>
      </form>

      {/* Modals */}
      <AirportPickerModal
        isOpen={airportModal !== null}
        title={airportModal === 'origin' ? 'Pilih Kota / Bandara Asal' : 'Pilih Kota / Bandara Tujuan'}
        selectedCode={airportModal === 'origin' ? query.origin : query.destination}
        disabledCode={airportModal === 'origin' ? query.destination : query.origin}
        onSelect={(code) => {
          if (airportModal === 'origin') {
            onClearFieldError('origin');
            onClearFieldError('destination');
            onChangeQuery((prev) => ({ ...prev, origin: code }));
          } else if (airportModal === 'destination') {
            onClearFieldError('destination');
            onChangeQuery((prev) => ({ ...prev, destination: code }));
          }
        }}
        onClose={() => setAirportModal(null)}
      />

      {calendarOpen && (
        <RoundTripCalendarModal
          isOpen={calendarOpen}
          tripType={query.tripType}
          initialDeparture={query.departureDate}
          initialReturn={query.returnDate}
          onApply={(dep, ret) => {
            onClearFieldError('departureDate');
            onClearFieldError('returnDate');
            onChangeQuery((prev) => ({
              ...prev,
              departureDate: dep,
              returnDate: ret,
            }));
          }}
          onClose={() => setCalendarOpen(false)}
        />
      )}
    </div>
  );
};
