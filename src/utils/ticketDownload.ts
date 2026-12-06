import type { BookedTicket } from '../types/flight';
import { PAYMENT_METHOD_LABELS } from './booking';
import {
  formatCurrency,
  formatDuration,
  formatPassengerSummary,
  formatShortDate,
} from './formatters';

function setFinderPattern(matrix: boolean[][], startRow: number, startCol: number) {
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
      const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      matrix[startRow + r][startCol + c] = isBorder || isCenter;
    }
  }
}

export function generateQrMatrix(seed: string, size = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  // Finder patterns (3 corners)
  setFinderPattern(matrix, 0, 0);
  setFinderPattern(matrix, 0, size - 7);
  setFinderPattern(matrix, size - 7, 0);

  // Deterministic pseudo-random fill for data modules
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      matrix[r][c] = (Math.abs(hash) % 10) < 5;
    }
  }

  return matrix;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function renderTicketToCanvas(ticket: BookedTicket): HTMLCanvasElement {
  const width = 840;
  const height = ticket.inboundFlight ? 1200 : 1040;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context tidak tersedia.');
  }

  // Outer background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, width, height);

  // Ticket card container
  const cardX = 36;
  const cardY = 36;
  const cardW = width - 72;
  const cardH = height - 72;

  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header band
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, 130, 24);
  ctx.clip();
  ctx.fillStyle = '#00843D';
  ctx.fillRect(cardX, cardY, cardW, 130);
  ctx.restore();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px Inter, system-ui, sans-serif';
  ctx.fillText('CITILINK MOBILE', cardX + 36, cardY + 54);
  ctx.font = '18px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#DCFCE7';
  ctx.fillText('E-TIKET PENERBANGAN (PROTOTIPE)', cardX + 36, cardY + 86);

  // Paid badge
  ctx.fillStyle = '#DCFCE7';
  drawRoundedRect(ctx, cardX + cardW - 220, cardY + 38, 184, 46, 23);
  ctx.fill();
  ctx.fillStyle = '#14532D';
  ctx.font = 'bold 17px Inter, system-ui, sans-serif';
  ctx.fillText('LUNAS • TERBIT', cardX + cardW - 196, cardY + 67);

  let y = cardY + 170;

  // Booking Code + E-Ticket + QR
  ctx.fillStyle = '#F8FAFC';
  drawRoundedRect(ctx, cardX + 36, y, cardW - 72, 165, 16);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '15px Inter, system-ui, sans-serif';
  ctx.fillText('KODE BOOKING (PNR)', cardX + 60, y + 38);

  ctx.fillStyle = '#00843D';
  ctx.font = 'bold 42px Inter, system-ui, sans-serif';
  ctx.fillText(ticket.bookingCode, cardX + 60, y + 88);

  ctx.fillStyle = '#475569';
  ctx.font = '15px Inter, system-ui, sans-serif';
  ctx.fillText(`No. E-Tiket: ${ticket.ticketNumber}`, cardX + 60, y + 125);
  ctx.fillText(
    `Diterbitkan: ${formatShortDate(ticket.createdAt.slice(0, 10))}`,
    cardX + 60,
    y + 148
  );

  // Draw QR Matrix on right side of PNR box
  const qr = generateQrMatrix(ticket.bookingCode, 21);
  const qrSizePx = 126;
  const cell = qrSizePx / qr.length;
  const qrX = cardX + cardW - 36 - qrSizePx - 24;
  const qrY = y + 20;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qrX - 6, qrY - 6, qrSizePx + 12, qrSizePx + 12);
  ctx.fillStyle = '#0F172A';
  for (let r = 0; r < qr.length; r++) {
    for (let c = 0; c < qr.length; c++) {
      if (qr[r][c]) {
        ctx.fillRect(qrX + c * cell, qrY + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }

  y += 195;

  // Passenger Info
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 20px Inter, system-ui, sans-serif';
  ctx.fillText('Data Penumpang & Pemesan', cardX + 36, y);
  y += 28;

  ctx.fillStyle = '#475569';
  ctx.font = '16px Inter, system-ui, sans-serif';
  ctx.fillText(`Nama Utama   : ${ticket.passenger.fullName}`, cardX + 36, y);
  y += 26;
  ctx.fillText(`Identitas    : ${ticket.passenger.idNumber}`, cardX + 36, y);
  y += 26;
  ctx.fillText(
    `Kontak       : ${ticket.passenger.email}  •  ${ticket.passenger.phone}`,
    cardX + 36,
    y
  );
  y += 26;
  ctx.fillText(
    `Jumlah Kursi : ${formatPassengerSummary(ticket.query.passengers)}`,
    cardX + 36,
    y
  );

  y += 34;
  ctx.strokeStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(cardX + 36, y);
  ctx.lineTo(cardX + cardW - 36, y);
  ctx.stroke();
  y += 34;

  // Helper to draw flight leg
  const drawFlightBox = (
    label: string,
    dateIso: string,
    flight: BookedTicket['outboundFlight']
  ) => {
    ctx.fillStyle = '#F8FAFC';
    drawRoundedRect(ctx, cardX + 36, y, cardW - 72, 136, 16);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.stroke();

    ctx.fillStyle = '#005226';
    ctx.font = 'bold 14px Inter, system-ui, sans-serif';
    ctx.fillText(
      `${label.toUpperCase()}  •  ${formatShortDate(dateIso)}`,
      cardX + 58,
      y + 32
    );

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 30px Inter, system-ui, sans-serif';
    ctx.fillText(
      `${flight.origin}  ${flight.departureTime}   →   ${flight.destination}  ${flight.arrivalTime}`,
      cardX + 58,
      y + 78
    );

    ctx.fillStyle = '#475569';
    ctx.font = '15px Inter, system-ui, sans-serif';
    ctx.fillText(
      `Citilink ${flight.flightNumber}  •  ${flight.aircraft}  •  Durasi ${formatDuration(
        flight.durationMinutes
      )}  •  Bagasi ${flight.baggageKg} kg`,
      cardX + 58,
      y + 112
    );
    y += 156;
  };

  drawFlightBox('Penerbangan Berangkat', ticket.query.departureDate, ticket.outboundFlight);

  if (ticket.inboundFlight) {
    drawFlightBox('Penerbangan Pulang', ticket.query.returnDate, ticket.inboundFlight);
  }

  y += 10;
  ctx.strokeStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(cardX + 36, y);
  ctx.lineTo(cardX + cardW - 36, y);
  ctx.stroke();
  y += 34;

  // Payment Summary
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 20px Inter, system-ui, sans-serif';
  ctx.fillText('Ringkasan Pembayaran', cardX + 36, y);
  y += 30;

  ctx.fillStyle = '#475569';
  ctx.font = '16px Inter, system-ui, sans-serif';
  ctx.fillText(
    `Metode Pembayaran : ${PAYMENT_METHOD_LABELS[ticket.paymentMethod].name}`,
    cardX + 36,
    y
  );
  y += 28;
  ctx.fillText(`Subtotal Tiket    : ${formatCurrency(ticket.subtotalPrice)}`, cardX + 36, y);
  y += 28;
  if (ticket.totalDiscount > 0) {
    ctx.fillStyle = '#16A34A';
    ctx.fillText(
      `Potongan Promo (${ticket.promoEvaluation.code}) : -${formatCurrency(ticket.totalDiscount)}`,
      cardX + 36,
      y
    );
    y += 28;
  }

  ctx.fillStyle = '#00843D';
  ctx.font = 'bold 24px Inter, system-ui, sans-serif';
  ctx.fillText(`Total Dibayar     : ${formatCurrency(ticket.totalPrice)}`, cardX + 36, y + 8);

  // Footer Note
  ctx.fillStyle = '#64748B';
  ctx.font = '14px Inter, system-ui, sans-serif';
  ctx.fillText(
    'Dokumen ini diterbitkan oleh Prototipe Citilink Mobile v1.1 untuk keperluan simulasi dan evaluasi UX.',
    cardX + 36,
    cardY + cardH - 28
  );

  return canvas;
}

export function downloadTicketPng(ticket: BookedTicket): void {
  const canvas = renderTicketToCanvas(ticket);
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `E-Tiket-Citilink-${ticket.bookingCode}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function printTicketPdf(): void {
  window.print();
}
