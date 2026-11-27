import type { PromoEvaluation, PromoItem, SearchQuery } from '../types/flight';
import { formatShortDate } from './formatters';

export function evaluatePromo(
  query: SearchQuery,
  promos: PromoItem[]
): PromoEvaluation {
  const cleanCode = query.promoCode.trim().toUpperCase();

  if (!cleanCode) {
    return {
      hasPromoInput: false,
      eligible: false,
      code: '',
      discountAmount: 0,
    };
  }

  const found = promos.find((p) => p.code.toUpperCase() === cleanCode);
  if (!found) {
    return {
      hasPromoInput: true,
      eligible: false,
      code: cleanCode,
      discountAmount: 0,
      reason: `Kode promo "${cleanCode}" tidak ditemukan. Periksa kembali penulisan kode atau lihat daftar promo aktif.`,
    };
  }

  if (found.status === 'expired') {
    return {
      hasPromoInput: true,
      eligible: false,
      code: cleanCode,
      promo: found,
      discountAmount: 0,
      reason: `Promo "${found.code}" telah berakhir pada ${formatShortDate(found.travelEnd)}. Jadwal reguler tetap ditampilkan.`,
    };
  }

  const routeKey = `${query.origin}-${query.destination}`;
  const isRouteValid =
    found.validRoutes.includes('ALL') || found.validRoutes.includes(routeKey);

  if (!isRouteValid) {
    return {
      hasPromoInput: true,
      eligible: false,
      code: cleanCode,
      promo: found,
      discountAmount: 0,
      reason: `Promo "${found.code}" tidak berlaku untuk rute ${query.origin} → ${query.destination}. Promo ini hanya berlaku untuk rute tertentu (${found.validRoutes.slice(0, 4).join(', ')}).`,
    };
  }

  const isDateValid =
    query.departureDate >= found.travelStart && query.departureDate <= found.travelEnd;

  if (!isDateValid) {
    return {
      hasPromoInput: true,
      eligible: false,
      code: cleanCode,
      promo: found,
      discountAmount: 0,
      reason: `Promo "${found.code}" tidak berlaku untuk tanggal keberangkatan ${formatShortDate(query.departureDate)} (berlaku ${formatShortDate(found.travelStart)} – ${formatShortDate(found.travelEnd)}).`,
    };
  }

  return {
    hasPromoInput: true,
    eligible: true,
    code: cleanCode,
    promo: found,
    discountAmount: found.discountType === 'fixed' ? found.discountValue : found.discountValue,
  };
}

export function applyPromoPrice(basePrice: number, evaluation: PromoEvaluation): number {
  if (!evaluation.eligible || !evaluation.promo) return basePrice;
  const { discountType, discountValue, maxDiscount } = evaluation.promo;
  if (discountType === 'fixed') {
    return Math.max(100000, basePrice - discountValue);
  }
  const rawDiscount = Math.round((basePrice * discountValue) / 100);
  const capped = maxDiscount ? Math.min(rawDiscount, maxDiscount) : rawDiscount;
  return Math.max(100000, basePrice - capped);
}
