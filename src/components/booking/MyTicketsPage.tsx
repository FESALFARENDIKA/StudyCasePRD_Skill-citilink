import React from 'react';
import { Ticket, Download, Eye, Plane, Search } from 'lucide-react';
import type { BookedTicket } from '../../types/flight';
import { formatCurrency, formatShortDate } from '../../utils/formatters';
import { downloadTicketPng } from '../../utils/ticketDownload';

interface MyTicketsPageProps {
  tickets: BookedTicket[];
  onViewTicket: (ticket: BookedTicket) => void;
  onGoSearch: () => void;
  onNotify: (msg: string) => void;
}

export const MyTicketsPage: React.FC<MyTicketsPageProps> = ({
  tickets,
  onViewTicket,
  onGoSearch,
  onNotify,
}) => {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
          Tiket Saya
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
          Riwayat e-tiket yang telah diterbitkan melalui simulasi pembayaran prototipe.
        </p>
      </div>

      {tickets.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 text-center space-y-3 shadow-xs">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-[#F1F5F9] text-[#475569] flex items-center justify-center">
            <Ticket className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Belum ada e-tiket yang diterbitkan
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] max-w-sm mx-auto">
            Cari jadwal penerbangan pulang-pergi, pilih penerbangan Anda, lalu selesaikan
            pembayaran prototipe untuk melihat dan mengunduh e-tiket di sini.
          </p>
          <button
            type="button"
            onClick={onGoSearch}
            className="h-10 px-5 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Search className="h-4 w-4" />
            <span>Cari Penerbangan</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <article
              key={ticket.bookingCode}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#E6F4EC] text-[#005226]">
                    PNR: {ticket.bookingCode}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D]">
                    LUNAS
                  </span>
                </div>
                <span className="text-xs font-bold text-[#00843D]">
                  {formatCurrency(ticket.totalPrice)}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                  <Plane className="h-4 w-4 text-[#00843D]" />
                  <span>
                    {ticket.query.origin} {ticket.inboundFlight ? '↔' : '→'}{' '}
                    {ticket.query.destination}
                  </span>
                </div>
                <div className="text-xs text-[#475569] mt-0.5">
                  Penumpang: <strong>{ticket.passenger.fullName}</strong> · Berangkat:{' '}
                  {formatShortDate(ticket.query.departureDate)}
                  {ticket.inboundFlight ? ` – Pulang: ${formatShortDate(ticket.query.returnDate)}` : ''}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => onViewTicket(ticket)}
                  className="flex-1 h-9 rounded-lg bg-[#00843D] hover:bg-[#006B31] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Lihat E-Tiket</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTicketPng(ticket);
                    onNotify(`E-Tiket-Citilink-${ticket.bookingCode}.png diunduh.`);
                  }}
                  className="flex-1 h-9 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5 text-[#00843D]" />
                  <span>Unduh PNG</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
