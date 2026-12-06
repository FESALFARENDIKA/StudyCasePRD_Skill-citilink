import { describe, expect, it, vi } from 'vitest';
import type { FlightItem, SearchQuery } from '../types/flight';
import { hasValidationErrors, validateSearchQuery } from '../utils/validation';
import { applyPromoPrice, evaluatePromo } from '../utils/promoEligibility';
import { PROMOS } from '../services/mockData';
import { FlightSearchError, searchFlightsMock } from '../services/flightSearchService';
import {
  calculateBookingTotals,
  generateBookingCode,
  generateTicketNumber,
  hasPassengerErrors,
  shiftQueryDepartureDate,
  validatePassengerIdentity,
} from '../utils/booking';
import { generateQrMatrix } from '../utils/ticketDownload';

const BASE_TODAY = '2026-11-27';

function makeQuery(overrides: Partial<SearchQuery> = {}): SearchQuery {
  return {
    tripType: 'round-trip',
    origin: 'SUB',
    destination: 'CGK',
    departureDate: '2026-12-05',
    returnDate: '2026-12-10',
    passengers: { adult: 1, child: 0, infant: 0 },
    promoCode: '',
    ...overrides,
  };
}

describe('Validation Rules (AC-001 s.d. AC-004, AC-028)', () => {
  it('AC-001: meloloskan pencarian PP dengan data lengkap dan valid', () => {
    const errors = validateSearchQuery(makeQuery(), BASE_TODAY);
    expect(hasValidationErrors(errors)).toBe(false);
  });

  it('AC-002: menolak pencarian PP saat tanggal kembali kosong', () => {
    const errors = validateSearchQuery(makeQuery({ returnDate: '' }), BASE_TODAY);
    expect(errors.returnDate).toContain('Tanggal kembali belum diisi');
  });

  it('AC-003: menolak pencarian saat kota asal dan tujuan sama', () => {
    const errors = validateSearchQuery(
      makeQuery({ origin: 'SUB', destination: 'SUB' }),
      BASE_TODAY
    );
    expect(errors.destination).toContain('berbeda dari kota asal');
  });

  it('AC-004: menolak tanggal berangkat di masa lalu dan tanggal kembali lebih awal', () => {
    const pastErr = validateSearchQuery(
      makeQuery({ departureDate: '2026-11-20' }),
      BASE_TODAY
    );
    expect(pastErr.departureDate).toBeDefined();

    const returnBeforeDepErr = validateSearchQuery(
      makeQuery({ departureDate: '2026-12-10', returnDate: '2026-12-05' }),
      BASE_TODAY
    );
    expect(returnBeforeDepErr.returnDate).toContain('tidak boleh lebih awal');
  });

  it('AC-028: mode Sekali Jalan tidak mewajibkan tanggal kembali, tetapi mode PP kembali mewajibkannya', () => {
    const oneWayErr = validateSearchQuery(
      makeQuery({ tripType: 'one-way', returnDate: '' }),
      BASE_TODAY
    );
    expect(hasValidationErrors(oneWayErr)).toBe(false);

    const backToPpErr = validateSearchQuery(
      makeQuery({ tripType: 'round-trip', returnDate: '' }),
      BASE_TODAY
    );
    expect(backToPpErr.returnDate).toBeDefined();
  });
});

describe('Promo Eligibility (AC-018 & AC-019)', () => {
  it('menerapkan potongan untuk promo valid yang memenuhi rute & tanggal', () => {
    const ev = evaluatePromo(makeQuery({ promoCode: 'PULANGKAMPUNG' }), PROMOS);
    expect(ev.eligible).toBe(true);
    expect(applyPromoPrice(800000, ev)).toBe(680000);
  });

  it('menjelaskan alasan spesifik ketika promo telah berakhir', () => {
    const ev = evaluatePromo(makeQuery({ promoCode: 'OKTOBERFLASH' }), PROMOS);
    expect(ev.eligible).toBe(false);
    expect(ev.reason).toContain('telah berakhir');
  });

  it('menjelaskan alasan spesifik ketika rute tidak memenuhi syarat promo', () => {
    const ev = evaluatePromo(
      makeQuery({ origin: 'SUB', destination: 'UPG', promoCode: 'BALILIBURAN' }),
      PROMOS
    );
    expect(ev.eligible).toBe(false);
    expect(ev.reason).toContain('tidak berlaku untuk rute');
  });
});

describe('Flight Search State & Recovery Service (AC-007 s.d. AC-013, AC-027)', () => {
  it('AC-007: mengembalikan jadwal berangkat dan pulang pada skenario normal', async () => {
    const ac = new AbortController();
    const onExtendedWait = vi.fn();
    const res = await searchFlightsMock(
      makeQuery(),
      'normal',
      ac.signal,
      { onExtendedWait },
      { normalDelayMs: 20, extendedWaitMs: 100, timeoutMs: 300 }
    );
    expect(res.outbound.length).toBeGreaterThan(0);
    expect(res.inbound.length).toBeGreaterThan(0);
    expect(onExtendedWait).not.toHaveBeenCalled();
  });

  it('AC-008: memicu callback ExtendedWait sebelum berhasil pada skenario slow_success', async () => {
    const ac = new AbortController();
    const onExtendedWait = vi.fn();
    const res = await searchFlightsMock(
      makeQuery(),
      'slow_success',
      ac.signal,
      { onExtendedWait },
      { extendedWaitMs: 25, slowSuccessDelayMs: 60, timeoutMs: 300 }
    );
    expect(onExtendedWait).toHaveBeenCalledTimes(1);
    expect(res.outbound.length).toBeGreaterThan(0);
  });

  it('AC-009: berhenti terkendali dengan error timeout saat melewati batas waktu', async () => {
    const ac = new AbortController();
    const onExtendedWait = vi.fn();
    await expect(
      searchFlightsMock(
        makeQuery(),
        'timeout',
        ac.signal,
        { onExtendedWait },
        { extendedWaitMs: 20, timeoutMs: 55 }
      )
    ).rejects.toMatchObject({ cause: 'timeout' });
    expect(onExtendedWait).toHaveBeenCalledTimes(1);
  });

  it('AC-010: membatalkan pencarian secara bersih saat AbortController dipanggil', async () => {
    const ac = new AbortController();
    const promise = searchFlightsMock(
      makeQuery(),
      'timeout',
      ac.signal,
      { onExtendedWait: vi.fn() },
      { extendedWaitMs: 100, timeoutMs: 300 }
    );
    ac.abort();
    await expect(promise).rejects.toThrow();
  });

  it('AC-013: mengembalikan daftar kosong pada skenario empty', async () => {
    const ac = new AbortController();
    const res = await searchFlightsMock(
      makeQuery(),
      'empty',
      ac.signal,
      { onExtendedWait: vi.fn() },
      { normalDelayMs: 20 }
    );
    expect(res.outbound).toHaveLength(0);
    expect(res.inbound).toHaveLength(0);
  });

  it('AC-027: mengembalikan FlightSearchError offline saat skenario offline', async () => {
    const ac = new AbortController();
    try {
      await searchFlightsMock(makeQuery(), 'offline', ac.signal, {
        onExtendedWait: vi.fn(),
      });
      expect.fail('Seharusnya melempar FlightSearchError');
    } catch (err) {
      expect(err).toBeInstanceOf(FlightSearchError);
      expect((err as FlightSearchError).cause).toBe('offline');
    }
  });
});

describe('Fitur Pelengkap & Pembayaran Prototipe v1.1 (AC-032 & AC-036)', () => {
  const sampleOutbound: FlightItem = {
    id: 'OUT-1',
    flightNumber: 'QG 711',
    origin: 'SUB',
    destination: 'CGK',
    departureTime: '06:15',
    arrivalTime: '07:45',
    durationMinutes: 90,
    price: 785000,
    seatsLeft: 7,
    baggageKg: 20,
    aircraft: 'Airbus A320',
  };

  const sampleInbound: FlightItem = {
    id: 'IN-1',
    flightNumber: 'QG 712',
    origin: 'CGK',
    destination: 'SUB',
    departureTime: '19:20',
    arrivalTime: '20:45',
    durationMinutes: 85,
    price: 810000,
    seatsLeft: 5,
    baggageKg: 20,
    aircraft: 'Airbus A320neo',
  };

  it('AC-032: shiftQueryDepartureDate menggeser tanggal pergi & pulang dengan mempertahankan selisih hari PP', () => {
    const shifted = shiftQueryDepartureDate(
      makeQuery({ departureDate: '2026-12-05', returnDate: '2026-12-10' }),
      '2026-12-07',
      BASE_TODAY
    );
    expect(shifted.departureDate).toBe('2026-12-07');
    expect(shifted.returnDate).toBe('2026-12-12');
  });

  it('AC-036: memvalidasi identitas penumpang untuk pembayaran prototipe', () => {
    const invalid = validatePassengerIdentity({
      fullName: 'Al',
      email: 'salah-email',
      phone: '0812',
      idNumber: '123',
    });
    expect(hasPassengerErrors(invalid)).toBe(true);
    expect(invalid.fullName).toBeDefined();
    expect(invalid.email).toBeDefined();
    expect(invalid.phone).toBeDefined();
    expect(invalid.idNumber).toBeDefined();

    const valid = validatePassengerIdentity({
      fullName: 'Teddy Febriansyah',
      email: 'teddy@student.ac.id',
      phone: '081234567890',
      idNumber: '3578012005060001',
    });
    expect(hasPassengerErrors(valid)).toBe(false);
  });

  it('AC-036: menghitung subtotal, diskon promo, dan total pembayaran untuk Dewasa + Anak (bayi bebas biaya)', () => {
    const promoEval = evaluatePromo(makeQuery({ promoCode: 'PULANGKAMPUNG' }), PROMOS);
    const totals = calculateBookingTotals(
      sampleOutbound,
      sampleInbound,
      { adult: 1, child: 1, infant: 1 },
      promoEval
    );
    expect(totals.payingSeats).toBe(2);
    expect(totals.subtotalPrice).toBe((785000 + 810000) * 2);
    expect(totals.totalDiscount).toBe(120000 * 2 * 2);
    expect(totals.totalPrice).toBe(totals.subtotalPrice - totals.totalDiscount);
  });

  it('AC-036: menghasilkan kode booking PNR 6 karakter, nomor e-tiket 990-..., dan matriks QR deterministik', () => {
    const pnr = generateBookingCode();
    const tkt = generateTicketNumber();
    expect(pnr).toMatch(/^QG[A-Z2-9]{4}$/);
    expect(tkt).toMatch(/^990-\d{10}$/);

    const qrA = generateQrMatrix(pnr, 21);
    const qrB = generateQrMatrix(pnr, 21);
    expect(qrA).toHaveLength(21);
    expect(qrA[0]).toHaveLength(21);
    expect(qrA).toEqual(qrB);
    expect(qrA[0][0]).toBe(true); // Finder pattern top-left
  });
});
