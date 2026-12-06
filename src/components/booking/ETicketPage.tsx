import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Download,
  Printer,
  Copy,
  Plane,
  Luggage,
  ArrowLeft,
  Search,
  Ticket,
} from 'lucide-react';
import type { BookedTicket } from '../../types/flight';
import { PAYMENT_METHOD_LABELS } from '../../utils/booking';
import {
  formatCurrency,
  formatDuration,
  formatPassengerSummary,
  formatShortDate,
} from '../../utils/formatters';
import {
  downloadTicketPng,
  generateQrMatrix,
  printTicketPdf,
} from '../../utils/ticketDownload';

interface ETicketPageProps {
  ticket: BookedTicket;
  fromMyTickets?: boolean;
  onBackToMyTickets?: () => void;
  onOpenMyTickets: () => void;
  onNewSearch: () => void;
  onNotify: (msg: string) => void;
}

export const ETicketPage: React.FC<ETicketPageProps> = ({
  ticket,
  fromMyTickets = false,
  onBackToMyTickets,
  onOpenMyTickets,
  onNewSearch,
  onNotify,
}) => {
  const qrMatrix = useMemo(() => generateQrMatrix(ticket.bookingCode, 21), [ticket.bookingCode]);

  const handleCopyBookingCode = async () => {
    try {
      await navigator.clipboard.writeText(ticket.bookingCode);
      onNotify(`Kode booking ${ticket.bookingCode} disalin.`);
    } catch {
      onNotify(`Kode booking Anda: ${ticket.bookingCode}`);
    }
  };

  const handleDownloadPng = () => {
    downloadTicketPng(ticket);
    onNotify(`E-Tiket E-Tiket-Citilink-${ticket.bookingCode}.png berhasil diunduh.`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {fromMyTickets && onBackToMyTickets && (
        <button
          type="button"
          data-no-print="true"
          onClick={onBackToMyTickets}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#00843D] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Tiket Saya</span>
        </button>
      )}

      {/* Success Banner */}
      {!fromMyTickets && (
        <div
          data-no-print="true"
          role="status"
          aria-live="polite"
          className="bg-[#DCFCE7] border border-[#16A34A]/30 rounded-xl p-3.5 flex items-start gap-2.5 text-[#14532D]"
        >
          <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <div className="font-bold">Pembayaran Simulasi Berhasil!</div>
            <p className="mt-0.5">
              E-Tiket Anda telah terbit dan tersimpan di menu <strong>Tiket Saya</strong>. Anda
              dapat langsung mengunduhnya dalam format PNG atau mencetaknya sebagai PDF.
            </p>
          </div>
        </div>
      )}

      {/* Printable E-Ticket Card */}
      <article
        data-print-ticket="true"
        className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm"
      >
        {/* Ticket Header */}
        <div className="bg-[#00843D] text-white p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center border border-white/20">
              <Plane className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-base leading-tight">CITILINK MOBILE</div>
              <div className="text-[11px] text-white/85">E-TIKET PENERBANGAN (PROTOTIPE)</div>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
            LUNAS • TERBIT
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* PNR + QR Block */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
                Kode Booking (PNR)
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tracking-wider text-[#00843D]">
                  {ticket.bookingCode}
                </span>
                <button
                  type="button"
                  data-no-print="true"
                  onClick={() => void handleCopyBookingCode()}
                  aria-label="Salin kode booking"
                  className="p-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#E6F4EC] text-[#475569]"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="text-[11px] text-[#475569]">
                No. E-Tiket: <strong>{ticket.ticketNumber}</strong>
              </div>
              <div className="text-[11px] text-[#64748B]">
                Terbit: {formatShortDate(ticket.createdAt.slice(0, 10))}
              </div>
            </div>

            {/* Deterministic SVG QR */}
            <div className="p-1.5 bg-white border border-[#E2E8F0] rounded-lg shrink-0">
              <svg
                width="76"
                height="76"
                viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                role="img"
                aria-label={`QR Code E-Tiket ${ticket.bookingCode}`}
              >
                <rect width={qrMatrix.length} height={qrMatrix.length} fill="#FFFFFF" />
                {qrMatrix.map((row, r) =>
                  row.map((filled, c) =>
                    filled ? (
                      <rect
                        key={`${r}-${c}`}
                        x={c}
                        y={r}
                        width={1}
                        height={1}
                        fill="#0F172A"
                      />
                    ) : null
                  )
                )}
              </svg>
            </div>
          </div>

          {/* Passenger Info */}
          <div className="space-y-1 text-xs sm:text-sm">
            <div className="font-bold text-[#0F172A]">Data Penumpang & Pemesan</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#475569]">
              <div>
                Nama Utama: <strong className="text-[#0F172A]">{ticket.passenger.fullName}</strong>
              </div>
              <div>
                Identitas: <strong className="text-[#0F172A]">{ticket.passenger.idNumber}</strong>
              </div>
              <div>Email: {ticket.passenger.email}</div>
              <div>HP: {ticket.passenger.phone}</div>
              <div className="sm:col-span-2">
                Kursi: <strong>{formatPassengerSummary(ticket.query.passengers)}</strong>
              </div>
            </div>
          </div>

          {/* Flight Legs */}
          <div className="space-y-2.5 pt-2 border-t border-dashed border-[#CBD5E1]">
            {[
              {
                label: 'Penerbangan Berangkat',
                date: ticket.query.departureDate,
                flight: ticket.outboundFlight,
              },
              ...(ticket.inboundFlight
                ? [
                    {
                      label: 'Penerbangan Pulang',
                      date: ticket.query.returnDate,
                      flight: ticket.inboundFlight,
                    },
                  ]
                : []),
            ].map((leg, idx) => (
              <div
                key={idx}
                className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#005226]">
                  <span>
                    {leg.label} · {formatShortDate(leg.date)}
                  </span>
                  <span>Citilink {leg.flight.flightNumber}</span>
                </div>
                <div className="flex items-center justify-between text-sm sm:text-base font-bold text-[#0F172A]">
                  <span>
                    {leg.flight.origin} {leg.flight.departureTime}
                  </span>
                  <span className="text-xs font-normal text-[#475569]">
                    → {formatDuration(leg.flight.durationMinutes)} →
                  </span>
                  <span>
                    {leg.flight.destination} {leg.flight.arrivalTime}
                  </span>
                </div>
                <div className="text-[11px] text-[#475569] flex items-center justify-between">
                  <span>{leg.flight.aircraft}</span>
                  <span className="inline-flex items-center gap-1">
                    <Luggage className="h-3 w-3 text-[#00843D]" />
                    Bagasi {leg.flight.baggageKg} kg
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Payment Summary */}
          <div className="pt-2 border-t border-[#E2E8F0] space-y-1 text-xs">
            <div className="flex justify-between text-[#475569]">
              <span>Metode Pembayaran</span>
              <span className="font-medium text-[#0F172A]">
                {PAYMENT_METHOD_LABELS[ticket.paymentMethod].name}
              </span>
            </div>
            {ticket.totalDiscount > 0 && (
              <div className="flex justify-between text-[#16A34A]">
                <span>Potongan Promo ({ticket.promoEvaluation.code})</span>
                <span>-{formatCurrency(ticket.totalDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm text-[#00843D] pt-1">
              <span>Total Dibayar</span>
              <span>{formatCurrency(ticket.totalPrice)}</span>
            </div>
          </div>

          <p className="text-[11px] text-[#64748B] pt-2 border-t border-[#E2E8F0]">
            Catatan: E-Tiket ini dihasilkan oleh prototipe Citilink Mobile v1.1 untuk simulasi alur
            pemesanan hingga unduh tiket.
          </p>
        </div>
      </article>

      {/* Download & Print Action Buttons */}
      <div data-no-print="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="h-11 px-4 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Unduh E-Tiket (PNG)</span>
        </button>
        <button
          type="button"
          onClick={printTicketPdf}
          className="h-11 px-4 rounded-[10px] border border-[#00843D] bg-white hover:bg-[#E6F4EC] text-[#00843D] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Printer className="h-4 w-4" />
          <span>Cetak / Simpan PDF</span>
        </button>
      </div>

      {/* Navigation Footer Actions */}
      <div data-no-print="true" className="grid grid-cols-2 gap-2.5">
        {!fromMyTickets && (
          <button
            type="button"
            onClick={onOpenMyTickets}
            className="h-10 px-3 rounded-[10px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] inline-flex items-center justify-center gap-1.5"
          >
            <Ticket className="h-3.5 w-3.5 text-[#00843D]" />
            <span>Lihat Tiket Saya</span>
          </button>
        )}
        <button
          type="button"
          onClick={onNewSearch}
          className={`h-10 px-3 rounded-[10px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] inline-flex items-center justify-center gap-1.5 ${
            fromMyTickets ? 'col-span-2' : ''
          }`}
        >
          <Search className="h-3.5 w-3.5 text-[#00843D]" />
          <span>Cari Penerbangan Baru</span>
        </button>
      </div>
    </div>
  );
};
