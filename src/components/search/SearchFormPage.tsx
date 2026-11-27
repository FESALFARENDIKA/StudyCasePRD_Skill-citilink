import React, { useRef, useState } from 'react';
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
} from 'lucide-react';
import type { SearchQuery, ValidationErrors } from '../../types/flight';
import { AIRPORTS } from '../../services/mockData';
import { getTodayIsoDate } from '../../utils/validation';
import {
  formatPassengerSummary,
  formatShortDate,
} from '../../utils/formatters';

interface SearchFormPageProps {
  query: SearchQuery;
  errors: ValidationErrors;
  isSubmitting: boolean;
  onChangeQuery: (updater: (prev: SearchQuery) => SearchQuery) => void;
  onClearFieldError: (field: keyof ValidationErrors) => void;
  onSwapRoute: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onOpenPromoTab: () => void;
}

export const SearchFormPage: React.FC<SearchFormPageProps> = ({
  query,
  errors,
  isSubmitting,
  onChangeQuery,
  onClearFieldError,
  onSwapRoute,
  onSubmit,
  onOpenPromoTab,
}) => {
  const [passengerOpen, setPassengerOpen] = useState(false);
  const returnDateRef = useRef<HTMLInputElement>(null);
  const todayIso = getTodayIsoDate();

  const originAirport = AIRPORTS.find((a) => a.code === query.origin);
  const destAirport = AIRPORTS.find((a) => a.code === query.destination);

  const isRoundTrip = query.tripType === 'round-trip';
  const isReturnMissing = isRoundTrip && !query.returnDate;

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
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Intro Heading */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
          Cari Penerbangan Citilink
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Isi rute dan tanggal perjalanan Anda. Sistem memastikan seluruh data lengkap sebelum
          memulai pencarian.
        </p>
      </div>

      {/* Main Search Form Card */}
      <form
        onSubmit={onSubmit}
        noValidate
        className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.06)] space-y-5"
      >
        {/* Trip Type Segmented Toggle */}
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-2">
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
              className={`h-11 rounded-lg text-sm font-semibold transition-all ${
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
              className={`h-11 rounded-lg text-sm font-semibold transition-all ${
                isRoundTrip
                  ? 'bg-white text-[#00843D] shadow-xs border border-[#E2E8F0]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Pulang-Pergi (PP)
            </button>
          </div>
        </div>

        {/* Route Section (Origin + Swap + Destination) */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-start">
          {/* Origin */}
          <div>
            <label
              htmlFor="origin-select"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Kota / Bandara Asal <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="origin-select"
              value={query.origin}
              onChange={(e) => {
                onClearFieldError('origin');
                onClearFieldError('destination');
                onChangeQuery((prev) => ({ ...prev, origin: e.target.value }));
              }}
              aria-invalid={Boolean(errors.origin)}
              aria-describedby={errors.origin ? 'origin-error' : undefined}
              className={`w-full h-12 px-3.5 rounded-[10px] text-sm bg-white border transition-colors ${
                errors.origin
                  ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                  : 'border-[#E2E8F0] focus:border-[#00843D]'
              }`}
            >
              <option value="">Pilih kota asal</option>
              {AIRPORTS.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.city} ({a.code})
                </option>
              ))}
            </select>
            {errors.origin && (
              <p
                id="origin-error"
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-[13px] text-[#DC2626]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errors.origin}</span>
              </p>
            )}
          </div>

          {/* Swap Button */}
          <div className="flex justify-center sm:pt-7">
            <button
              type="button"
              onClick={onSwapRoute}
              aria-label="Tukar kota asal dan kota tujuan"
              title="Tukar rute"
              className="h-11 w-11 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#E6F4EC] hover:border-[#00843D] text-[#00843D] flex items-center justify-center transition-colors"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          </div>

          {/* Destination */}
          <div>
            <label
              htmlFor="destination-select"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Kota / Bandara Tujuan <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="destination-select"
              value={query.destination}
              onChange={(e) => {
                onClearFieldError('destination');
                onChangeQuery((prev) => ({ ...prev, destination: e.target.value }));
              }}
              aria-invalid={Boolean(errors.destination)}
              aria-describedby={errors.destination ? 'destination-error' : undefined}
              className={`w-full h-12 px-3.5 rounded-[10px] text-sm bg-white border transition-colors ${
                errors.destination
                  ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                  : 'border-[#E2E8F0] focus:border-[#00843D]'
              }`}
            >
              <option value="">Pilih kota tujuan</option>
              {AIRPORTS.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.city} ({a.code})
                </option>
              ))}
            </select>
            {errors.destination && (
              <p
                id="destination-error"
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-[13px] text-[#DC2626]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errors.destination}</span>
              </p>
            )}
          </div>
        </div>

        {/* Dates Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Departure Date */}
          <div>
            <label
              htmlFor="departure-date"
              className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] mb-1.5"
            >
              <Calendar className="h-4 w-4 text-[#00843D]" />
              <span>
                Tanggal Keberangkatan <span className="text-[#DC2626]">*</span>
              </span>
            </label>
            <input
              id="departure-date"
              type="date"
              min={todayIso}
              value={query.departureDate}
              onChange={(e) => {
                const newDep = e.target.value;
                onClearFieldError('departureDate');
                onClearFieldError('returnDate');
                onChangeQuery((prev) => ({
                  ...prev,
                  departureDate: newDep,
                  returnDate:
                    prev.returnDate && newDep && prev.returnDate < newDep
                      ? ''
                      : prev.returnDate,
                }));
              }}
              aria-invalid={Boolean(errors.departureDate)}
              aria-describedby={errors.departureDate ? 'departure-error' : undefined}
              className={`w-full h-12 px-3.5 rounded-[10px] text-sm bg-white border transition-colors ${
                errors.departureDate
                  ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                  : 'border-[#E2E8F0] focus:border-[#00843D]'
              }`}
            />
            {errors.departureDate && (
              <p
                id="departure-error"
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-[13px] text-[#DC2626]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errors.departureDate}</span>
              </p>
            )}
          </div>

          {/* Return Date (Active when Round-Trip) */}
          {isRoundTrip ? (
            <div>
              <label
                htmlFor="return-date"
                className="flex items-center justify-between text-sm font-medium text-[#0F172A] mb-1.5"
              >
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#00843D]" />
                  <span>
                    Tanggal Kepulangan <span className="text-[#DC2626]">*</span>
                  </span>
                </span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#E6F4EC] text-[#005226]">
                  Wajib PP
                </span>
              </label>
              <input
                ref={returnDateRef}
                id="return-date"
                type="date"
                min={query.departureDate || todayIso}
                value={query.returnDate}
                onChange={(e) => {
                  onClearFieldError('returnDate');
                  onChangeQuery((prev) => ({ ...prev, returnDate: e.target.value }));
                }}
                aria-invalid={Boolean(errors.returnDate)}
                aria-describedby={errors.returnDate ? 'return-error' : 'return-hint'}
                className={`w-full h-12 px-3.5 rounded-[10px] text-sm bg-white border transition-colors ${
                  errors.returnDate
                    ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                    : 'border-[#E2E8F0] focus:border-[#00843D]'
                }`}
              />
              {errors.returnDate ? (
                <p
                  id="return-error"
                  role="alert"
                  className="mt-1.5 flex items-start gap-1.5 text-[13px] font-medium text-[#DC2626]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errors.returnDate}</span>
                </p>
              ) : (
                <p id="return-hint" className="mt-1.5 text-xs text-[#475569]">
                  {query.returnDate
                    ? 'Tanggal kembali sudah terisi.'
                    : 'Pilih tanggal kembali agar pencarian pulang-pergi dapat diproses.'}
                </p>
              )}
            </div>
          ) : (
            <div className="flex items-center rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#475569]">
              <Info className="h-4 w-4 text-[#64748B] shrink-0 mr-2" />
              <span>
                Mode <strong>Sekali Jalan</strong> aktif. Ubah ke Pulang-Pergi (PP) jika ingin
                memilih tanggal kembali.
              </span>
            </div>
          )}
        </div>

        {/* Passengers & Promo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Passenger Selector */}
          <div>
            <span className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] mb-1.5">
              <Users className="h-4 w-4 text-[#00843D]" />
              <span>Jumlah Penumpang</span>
            </span>
            <button
              type="button"
              onClick={() => setPassengerOpen((prev) => !prev)}
              aria-expanded={passengerOpen}
              className="w-full h-12 px-3.5 rounded-[10px] border border-[#E2E8F0] bg-white text-left text-sm flex items-center justify-between hover:border-[#00843D] transition-colors"
            >
              <span className="truncate">{formatPassengerSummary(query.passengers)}</span>
              <ChevronRight
                className={`h-4 w-4 text-[#475569] transition-transform ${
                  passengerOpen ? 'rotate-90' : ''
                }`}
              />
            </button>

            {passengerOpen && (
              <div className="mt-2 p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
                {[
                  { key: 'adult' as const, label: 'Dewasa', sub: '≥ 12 tahun', min: 1 },
                  { key: 'child' as const, label: 'Anak', sub: '2–11 tahun', min: 0 },
                  { key: 'infant' as const, label: 'Bayi', sub: '< 2 tahun (maks. = Dewasa)', min: 0 },
                ].map((row) => (
                  <div key={row.key} className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-[#0F172A]">{row.label}</div>
                      <div className="text-xs text-[#475569]">{row.sub}</div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => updatePassenger(row.key, -1)}
                        disabled={query.passengers[row.key] <= row.min}
                        aria-label={`Kurangi penumpang ${row.label}`}
                        className="h-8 w-8 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-center disabled:opacity-40 hover:border-[#00843D]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-semibold">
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
              <p role="alert" className="mt-1.5 text-[13px] text-[#DC2626]">
                {errors.passengers}
              </p>
            )}
          </div>

          {/* Promo Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="promo-code"
                className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A]"
              >
                <Tag className="h-4 w-4 text-[#00843D]" />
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
              className="w-full h-12 px-3.5 rounded-[10px] text-sm bg-white border border-[#E2E8F0] focus:border-[#00843D] uppercase placeholder:normal-case"
            />
          </div>
        </div>

        {/* Ringkasan Verifikasi Data Sebelum Pencarian (UX-05) */}
        <div
          className={`rounded-xl p-3.5 border ${
            isReturnMissing
              ? 'bg-[#FEF3C7]/60 border-[#F59E0B]/40'
              : 'bg-[#E6F4EC]/70 border-[#00843D]/25'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#0F172A]">
              Ringkasan Cek Data Pencarian
            </span>
            {isReturnMissing ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309]">
                <AlertCircle className="h-3.5 w-3.5" />
                Tanggal kembali belum diisi
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#005226]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Data siap dicari
              </span>
            )}
          </div>
          <div className="text-sm text-[#0F172A] font-medium">
            {originAirport ? `${originAirport.city} (${originAirport.code})` : 'Asal belum dipilih'}{' '}
            {isRoundTrip ? '↔' : '→'}{' '}
            {destAirport ? `${destAirport.city} (${destAirport.code})` : 'Tujuan belum dipilih'}
          </div>
          <div className="text-xs text-[#475569] mt-1 flex flex-wrap gap-x-3 gap-y-1">
            <span>Berangkat: {formatShortDate(query.departureDate)}</span>
            {isRoundTrip && (
              <span className={isReturnMissing ? 'font-semibold text-[#B45309]' : ''}>
                Kembali: {query.returnDate ? formatShortDate(query.returnDate) : 'Belum dipilih'}
              </span>
            )}
            <span>Penumpang: {formatPassengerSummary(query.passengers)}</span>
            {query.promoCode.trim() && <span>Promo: {query.promoCode.trim()}</span>}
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
    </div>
  );
};
