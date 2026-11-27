import type {
  ErrorCause,
  SearchQuery,
  SearchResultPayload,
  SimulationScenario,
} from '../types/flight';
import { generateMockFlights, PROMOS } from './mockData';
import { evaluatePromo } from '../utils/promoEligibility';

export interface SearchCallbacks {
  onExtendedWait: () => void;
}

export interface SearchConfig {
  extendedWaitMs?: number;
  timeoutMs?: number;
  normalDelayMs?: number;
  slowSuccessDelayMs?: number;
}

export class FlightSearchError extends Error {
  cause: ErrorCause;

  constructor(cause: ErrorCause, message: string) {
    super(message);
    this.name = 'FlightSearchError';
    this.cause = cause;
  }
}

export function searchFlightsMock(
  query: SearchQuery,
  scenario: SimulationScenario,
  signal: AbortSignal,
  callbacks: SearchCallbacks,
  config: SearchConfig = {}
): Promise<SearchResultPayload> {
  const extendedWaitMs = config.extendedWaitMs ?? 5000;
  const timeoutMs = config.timeoutMs ?? 15000;
  const normalDelayMs = config.normalDelayMs ?? 1400;
  const slowSuccessDelayMs = config.slowSuccessDelayMs ?? 7200;

  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Pencarian dibatalkan', 'AbortError'));
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    const cleanup = () => {
      timers.forEach((t) => clearTimeout(t));
    };

    const onAbort = () => {
      cleanup();
      reject(new DOMException('Pencarian dibatalkan', 'AbortError'));
    };

    signal.addEventListener('abort', onAbort, { once: true });

    // Offline immediate check (browser offline or simulated offline)
    if (scenario === 'offline' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      timers.push(
        setTimeout(() => {
          cleanup();
          signal.removeEventListener('abort', onAbort);
          reject(
            new FlightSearchError(
              'offline',
              'Koneksi internet Anda sedang terputus. Periksa jaringan Anda, lalu coba kembali.'
            )
          );
        }, 700)
      );
      return;
    }

    // Extended wait trigger
    timers.push(
      setTimeout(() => {
        if (!signal.aborted) {
          callbacks.onExtendedWait();
        }
      }, extendedWaitMs)
    );

    // Timeout guard
    timers.push(
      setTimeout(() => {
        cleanup();
        signal.removeEventListener('abort', onAbort);
        reject(
          new FlightSearchError(
            'timeout',
            'Pencarian melebihi batas waktu tunggu. Layanan mungkin sedang sibuk. Silakan coba lagi atau ubah tanggal pencarian.'
          )
        );
      }, timeoutMs)
    );

    if (scenario === 'timeout') {
      // Let timeout guard trigger after extendedWaitMs & timeoutMs
      return;
    }

    if (scenario === 'server_error') {
      timers.push(
        setTimeout(() => {
          cleanup();
          signal.removeEventListener('abort', onAbort);
          reject(
            new FlightSearchError(
              'server',
              'Terjadi kendala sementara saat memuat jadwal penerbangan. Silakan coba kembali beberapa saat lagi.'
            )
          );
        }, 1600)
      );
      return;
    }

    const responseDelay = scenario === 'slow_success' ? slowSuccessDelayMs : normalDelayMs;

    timers.push(
      setTimeout(() => {
        cleanup();
        signal.removeEventListener('abort', onAbort);

        const promoEvaluation = evaluatePromo(query, PROMOS);

        if (scenario === 'empty') {
          resolve({
            outbound: [],
            inbound: [],
            promoEvaluation,
          });
          return;
        }

        const outbound = generateMockFlights(query.origin, query.destination, 'OUT');
        const inbound =
          query.tripType === 'round-trip'
            ? generateMockFlights(query.destination, query.origin, 'IN')
            : [];

        resolve({
          outbound,
          inbound,
          promoEvaluation,
        });
      }, responseDelay)
    );
  });
}
