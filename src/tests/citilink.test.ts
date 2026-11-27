import { describe, expect, it, vi } from 'vitest';
import type { SearchQuery } from '../types/flight';
import { hasValidationErrors, validateSearchQuery } from '../utils/validation';
import { applyPromoPrice, evaluatePromo } from '../utils/promoEligibility';
import { PROMOS } from '../services/mockData';
import { FlightSearchError, searchFlightsMock } from '../services/flightSearchService';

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
