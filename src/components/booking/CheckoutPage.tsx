import React, { useState } from 'react';
import {
  ArrowLeft,
  CreditCard,
  ShieldCheck,
  User,
  Plane,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type {
  BookedTicket,
  FlightItem,
  PassengerIdentity,
  PassengerValidationErrors,
  PaymentMethod,
  PromoEvaluation,
  SearchQuery,
} from '../../types/flight';
import {
  calculateBookingTotals,
  generateBookingCode,
  generateTicketNumber,
  hasPassengerErrors,
  PAYMENT_METHOD_LABELS,
  validatePassengerIdentity,
} from '../../utils/booking';
import {
  formatCurrency,
  formatPassengerSummary,
  formatShortDate,
} from '../../utils/formatters';

interface CheckoutPageProps {
  query: SearchQuery;
  outboundFlight: FlightItem;
  inboundFlight: FlightItem | null;
  promoEvaluation: PromoEvaluation;
  onBackToResults: () => void;
  onPaymentComplete: (ticket: BookedTicket) => void;
}

const PAYMENT_OPTIONS: PaymentMethod[] = [
  'qris',
  'va_bca',
  'va_mandiri',
  'gopay',
  'ovo',
];

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  query,
  outboundFlight,
  inboundFlight,
  promoEvaluation,
  onBackToResults,
  onPaymentComplete,
}) => {
  const [passenger, setPassenger] = useState<PassengerIdentity>({
    fullName: '',
    email: '',
    phone: '',
    idNumber: '',
  });
  const [errors, setErrors] = useState<PassengerValidationErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [isProcessing, setIsProcessing] = useState(false);

  const totals = calculateBookingTotals(
    outboundFlight,
    inboundFlight,
    query.passengers,
    promoEvaluation
  );

  const fillSamplePersona = () => {
    setErrors({});
    setPassenger({
      fullName: 'Teddy Febriansyah',
      email: 'teddy.febriansyah@student.ac.id',
      phone: '081234567890',
      idNumber: '3578012005060001',
    });
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    const valErrors = validatePassengerIdentity(passenger);
    if (hasPassengerErrors(valErrors)) {
      setErrors(valErrors);
      return;
    }

    setErrors({});
    setIsProcessing(true);

    setTimeout(() => {
      const ticket: BookedTicket = {
        bookingCode: generateBookingCode(),
        ticketNumber: generateTicketNumber(),
        createdAt: new Date().toISOString(),
        status: 'PAID',
        paymentMethod,
        passenger: {
          fullName: passenger.fullName.trim(),
          email: passenger.email.trim(),
          phone: passenger.phone.trim(),
          idNumber: passenger.idNumber.trim(),
        },
        query,
        outboundFlight,
        inboundFlight,
        promoEvaluation,
        subtotalPrice: totals.subtotalPrice,
        totalDiscount: totals.totalDiscount,
        totalPrice: totals.totalPrice,
      };
      setIsProcessing(false);
      onPaymentComplete(ticket);
    }, 1100);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToResults}
          disabled={isProcessing}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#00843D] hover:underline disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Hasil</span>
        </button>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#075985] text-[11px] font-semibold">
          <ShieldCheck className="h-3.5 w-3.5" />
          Pembayaran Prototipe (Simulasi)
        </span>
      </div>

      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">Konfirmasi & Pembayaran Tiket</h1>
        <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
          Lengkapi data penumpang dan pilih metode pembayaran simulasi untuk menerbitkan e-tiket.
        </p>
      </div>

      {/* Flight Summary Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
          <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
            <Plane className="h-3.5 w-3.5 text-[#00843D]" />
            Ringkasan Jadwal Terpilih
          </span>
          <span>{formatPassengerSummary(query.passengers)}</span>
        </div>

        <div className="space-y-2 text-xs sm:text-sm">
          <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2">
            <div>
              <div className="font-bold text-[#0F172A]">
                Berangkat · {outboundFlight.origin} → {outboundFlight.destination}
              </div>
              <div className="text-xs text-[#475569]">
                {formatShortDate(query.departureDate)} · {outboundFlight.flightNumber} (
                {outboundFlight.departureTime} – {outboundFlight.arrivalTime})
              </div>
            </div>
            <span className="font-bold text-[#00843D] shrink-0">
              {formatCurrency(outboundFlight.price)}
            </span>
          </div>

          {inboundFlight && (
            <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-[#0F172A]">
                  Pulang · {inboundFlight.origin} → {inboundFlight.destination}
                </div>
                <div className="text-xs text-[#475569]">
                  {formatShortDate(query.returnDate)} · {inboundFlight.flightNumber} (
                  {inboundFlight.departureTime} – {inboundFlight.arrivalTime})
                </div>
              </div>
              <span className="font-bold text-[#00843D] shrink-0">
                {formatCurrency(inboundFlight.price)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Checkout Form */}
      <form onSubmit={handlePaySubmit} noValidate className="space-y-4">
        {/* Passenger Data */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3.5 shadow-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#00843D]" />
              <h2 className="text-sm font-bold text-[#0F172A]">Data Penumpang Utama</h2>
            </div>
            <button
              type="button"
              onClick={fillSamplePersona}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#E6F4EC] text-[#005226] hover:bg-[#DCFCE7] inline-flex items-center gap-1"
            >
              <Sparkles className="h-3 w-3" />
              <span>Isi Contoh (Teddy)</span>
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="pax-name" className="block text-xs font-medium text-[#0F172A] mb-1">
                Nama Lengkap <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="pax-name"
                type="text"
                value={passenger.fullName}
                onChange={(e) => {
                  setErrors((prev) => ({ ...prev, fullName: undefined }));
                  setPassenger((prev) => ({ ...prev, fullName: e.target.value }));
                }}
                placeholder="Sesuai KTP / KTM / Paspor"
                className={`w-full h-11 px-3 rounded-[10px] text-sm border ${
                  errors.fullName ? 'border-2 border-[#DC2626] bg-[#FEF2F2]' : 'border-[#E2E8F0]'
                }`}
              />
              {errors.fullName && (
                <p role="alert" className="mt-1 flex items-center gap-1 text-xs text-[#DC2626]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.fullName}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="pax-email" className="block text-xs font-medium text-[#0F172A] mb-1">
                  Email <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="pax-email"
                  type="email"
                  value={passenger.email}
                  onChange={(e) => {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                    setPassenger((prev) => ({ ...prev, email: e.target.value }));
                  }}
                  placeholder="nama@email.com"
                  className={`w-full h-11 px-3 rounded-[10px] text-sm border ${
                    errors.email ? 'border-2 border-[#DC2626] bg-[#FEF2F2]' : 'border-[#E2E8F0]'
                  }`}
                />
                {errors.email && (
                  <p role="alert" className="mt-1 flex items-center gap-1 text-xs text-[#DC2626]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pax-phone" className="block text-xs font-medium text-[#0F172A] mb-1">
                  Nomor HP <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="pax-phone"
                  type="tel"
                  value={passenger.phone}
                  onChange={(e) => {
                    setErrors((prev) => ({ ...prev, phone: undefined }));
                    setPassenger((prev) => ({ ...prev, phone: e.target.value }));
                  }}
                  placeholder="0812xxxxxxxx"
                  className={`w-full h-11 px-3 rounded-[10px] text-sm border ${
                    errors.phone ? 'border-2 border-[#DC2626] bg-[#FEF2F2]' : 'border-[#E2E8F0]'
                  }`}
                />
                {errors.phone && (
                  <p role="alert" className="mt-1 flex items-center gap-1 text-xs text-[#DC2626]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.phone}</span>
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="pax-id" className="block text-xs font-medium text-[#0F172A] mb-1">
                NIK / KTM / Paspor <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="pax-id"
                type="text"
                value={passenger.idNumber}
                onChange={(e) => {
                  setErrors((prev) => ({ ...prev, idNumber: undefined }));
                  setPassenger((prev) => ({ ...prev, idNumber: e.target.value }));
                }}
                placeholder="Minimal 8 karakter"
                className={`w-full h-11 px-3 rounded-[10px] text-sm border ${
                  errors.idNumber ? 'border-2 border-[#DC2626] bg-[#FEF2F2]' : 'border-[#E2E8F0]'
                }`}
              />
              {errors.idNumber && (
                <p role="alert" className="mt-1 flex items-center gap-1 text-xs text-[#DC2626]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.idNumber}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Prototype Payment Method */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-xs">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-[#00843D]" />
            <h2 className="text-sm font-bold text-[#0F172A]">Metode Pembayaran (Simulasi)</h2>
          </div>

          <div className="space-y-2" role="radiogroup" aria-label="Metode pembayaran">
            {PAYMENT_OPTIONS.map((method) => {
              const meta = PAYMENT_METHOD_LABELS[method];
              const selected = paymentMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setPaymentMethod(method)}
                  className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                    selected
                      ? 'border-2 border-[#00843D] bg-[#E6F4EC]/50'
                      : 'border-[#E2E8F0] hover:border-[#00843D]/60'
                  }`}
                >
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-[#0F172A]">{meta.name}</div>
                    <div className="text-[11px] text-[#475569]">{meta.subtitle}</div>
                  </div>
                  <div
                    className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                      selected ? 'border-[#00843D]' : 'border-[#94A3B8]'
                    }`}
                  >
                    {selected && <div className="h-2 w-2 rounded-full bg-[#00843D]" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2 text-xs sm:text-sm shadow-xs">
          <div className="flex items-center justify-between text-[#475569]">
            <span>Subtotal ({totals.payingSeats} penumpang berbayar)</span>
            <span>{formatCurrency(totals.subtotalPrice)}</span>
          </div>
          {totals.totalDiscount > 0 && (
            <div className="flex items-center justify-between text-[#16A34A] font-medium">
              <span>Potongan Promo ({promoEvaluation.code})</span>
              <span>-{formatCurrency(totals.totalDiscount)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-[#475569]">
            <span>Biaya Layanan Prototipe</span>
            <span>Rp0</span>
          </div>
          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between font-bold text-base text-[#0F172A]">
            <span>Total Pembayaran</span>
            <span className="text-[#00843D]">{formatCurrency(totals.totalPrice)}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={isProcessing}
          className="w-full h-12 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] disabled:opacity-70 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-xs"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Memproses Pembayaran Simulasi...</span>
            </>
          ) : (
            <>
              <CreditCard className="h-4 w-4" />
              <span>Bayar Sekarang ({formatCurrency(totals.totalPrice)})</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
