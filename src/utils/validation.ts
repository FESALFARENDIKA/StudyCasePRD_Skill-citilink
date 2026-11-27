import type { SearchQuery, ValidationErrors } from '../types/flight';

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const ny = date.getFullYear();
  const nm = String(date.getMonth() + 1).padStart(2, '0');
  const nd = String(date.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function validateSearchQuery(
  query: SearchQuery,
  todayIso: string = getTodayIsoDate()
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!query.origin.trim()) {
    errors.origin = 'Pilih kota atau bandara keberangkatan terlebih dahulu.';
  }

  if (!query.destination.trim()) {
    errors.destination = 'Pilih kota atau bandara tujuan terlebih dahulu.';
  } else if (query.origin.trim() && query.origin === query.destination) {
    errors.destination = 'Kota tujuan harus berbeda dari kota asal.';
  }

  if (!query.departureDate.trim()) {
    errors.departureDate = 'Pilih tanggal keberangkatan terlebih dahulu.';
  } else if (query.departureDate < todayIso) {
    errors.departureDate = 'Pilih tanggal keberangkatan mulai hari ini atau setelahnya.';
  }

  if (query.tripType === 'round-trip') {
    if (!query.returnDate.trim()) {
      errors.returnDate =
        'Tanggal kembali belum diisi. Pilih tanggal kembali untuk pencarian pulang-pergi.';
    } else if (query.departureDate && query.returnDate < query.departureDate) {
      errors.returnDate = 'Tanggal kembali tidak boleh lebih awal dari tanggal keberangkatan.';
    }
  }

  if (query.passengers.adult < 1) {
    errors.passengers = 'Minimal terdapat 1 penumpang dewasa.';
  } else if (query.passengers.infant > query.passengers.adult) {
    errors.passengers = 'Jumlah penumpang bayi tidak boleh melebihi jumlah penumpang dewasa.';
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}
