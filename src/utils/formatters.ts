import type { PassengerCount } from '../types/flight';

const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatCurrency(amount: number): string {
  return `Rp${amount.toLocaleString('id-ID')}`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return 'Belum dipilih';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts.map(Number);
  const monthLabel = MONTHS_ID[(m || 1) - 1] ?? '';
  return `${d} ${monthLabel} ${y}`;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}j ${m}m`;
}

export function getTotalPassengers(p: PassengerCount): number {
  return p.adult + p.child + p.infant;
}

export function formatPassengerSummary(p: PassengerCount): string {
  const parts: string[] = [];
  if (p.adult > 0) parts.push(`${p.adult} Dewasa`);
  if (p.child > 0) parts.push(`${p.child} Anak`);
  if (p.infant > 0) parts.push(`${p.infant} Bayi`);
  return parts.join(', ');
}
