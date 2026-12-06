import type {
  FlightItem,
  PassengerCount,
  PassengerIdentity,
  PassengerValidationErrors,
  PaymentMethod,
  PromoEvaluation,
  SearchQuery,
} from '../types/flight';
import { applyPromoPrice } from './promoEligibility';
import { addDaysIso, getTodayIsoDate } from './validation';

const PNR_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, { name: string; subtitle: string }> = {
  qris: { name: 'QRIS Instan', subtitle: 'Scan QR dengan e-wallet atau mobile banking' },
  va_bca: { name: 'Virtual Account BCA', subtitle: 'Verifikasi otomatis (simulasi prototipe)' },
  va_mandiri: { name: 'Virtual Account Mandiri', subtitle: 'Transfer VA Bank Mandiri' },
  gopay: { name: 'GoPay', subtitle: 'Pembayaran instan dompet digital GoPay' },
  ovo: { name: 'OVO', subtitle: 'Pembayaran instan dompet digital OVO' },
};

export function generateBookingCode(): string {
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    const idx = Math.floor(Math.random() * PNR_ALPHABET.length);
    suffix += PNR_ALPHABET[idx];
  }
  return `QG${suffix}`;
}

export function generateTicketNumber(): string {
  let digits = '';
  for (let i = 0; i < 10; i++) {
    digits += String(Math.floor(Math.random() * 10));
  }
  return `990-${digits}`;
}

export function validatePassengerIdentity(
  p: PassengerIdentity
): PassengerValidationErrors {
  const errors: PassengerValidationErrors = {};

  if (p.fullName.trim().length < 3) {
    errors.fullName = 'Nama lengkap minimal 3 karakter sesuai identitas.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(p.email.trim())) {
    errors.email = 'Masukkan alamat email yang valid untuk pengiriman e-tiket.';
  }

  const digitsOnly = p.phone.replace(/\D/g, '');
  if (digitsOnly.length < 10) {
    errors.phone = 'Nomor HP minimal 10 digit angka.';
  }

  if (p.idNumber.trim().length < 8) {
    errors.idNumber = 'Nomor identitas (NIK / KTM / Paspor) minimal 8 karakter.';
  }

  return errors;
}

export function hasPassengerErrors(errors: PassengerValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function calculateBookingTotals(
  outbound: FlightItem,
  inbound: FlightItem | null,
  passengers: PassengerCount,
  promoEvaluation: PromoEvaluation
): {
  payingSeats: number;
  basePerSeat: number;
  discountedPerSeat: number;
  subtotalPrice: number;
  totalDiscount: number;
  totalPrice: number;
} {
  const payingSeats = Math.max(1, passengers.adult + passengers.child);
  const basePerSeat = outbound.price + (inbound ? inbound.price : 0);
  const discountedPerSeat =
    applyPromoPrice(outbound.price, promoEvaluation) +
    (inbound ? applyPromoPrice(inbound.price, promoEvaluation) : 0);

  const subtotalPrice = basePerSeat * payingSeats;
  const totalPrice = discountedPerSeat * payingSeats;
  const totalDiscount = Math.max(0, subtotalPrice - totalPrice);

  return {
    payingSeats,
    basePerSeat,
    discountedPerSeat,
    subtotalPrice,
    totalDiscount,
    totalPrice,
  };
}

function diffDaysIso(startIso: string, endIso: string): number {
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  const startUtc = Date.UTC(sy, (sm || 1) - 1, sd || 1);
  const endUtc = Date.UTC(ey, (em || 1) - 1, ed || 1);
  return Math.round((endUtc - startUtc) / (1000 * 60 * 60 * 24));
}

export function shiftQueryDepartureDate(
  query: SearchQuery,
  newDepartureDate: string,
  todayIso: string = getTodayIsoDate()
): SearchQuery {
  const clampedDeparture = newDepartureDate < todayIso ? todayIso : newDepartureDate;

  if (query.tripType !== 'round-trip' || !query.returnDate) {
    return {
      ...query,
      departureDate: clampedDeparture,
    };
  }

  const gap = Math.max(0, diffDaysIso(query.departureDate, query.returnDate));
  const shiftedReturn = addDaysIso(clampedDeparture, gap);

  return {
    ...query,
    departureDate: clampedDeparture,
    returnDate: shiftedReturn < clampedDeparture ? clampedDeparture : shiftedReturn,
  };
}
