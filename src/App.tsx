import React, { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActiveTab,
  ErrorCause,
  LastFailureContext,
  SearchResultPayload,
  SearchStatus,
  SimulationScenario,
  ValidationErrors,
} from './types/flight';
import { useSessionSearchState } from './hooks/useSessionSearchState';
import { hasValidationErrors, validateSearchQuery } from './utils/validation';
import { FlightSearchError, searchFlightsMock } from './services/flightSearchService';
import { formatShortDate } from './utils/formatters';
import { AppShell } from './components/layout/AppShell';
import { SearchFormPage } from './components/search/SearchFormPage';
import { SearchingPage } from './components/status/SearchingPage';
import { ResultsPage } from './components/flights/ResultsPage';
import { PromoPage } from './components/promo/PromoPage';
import { HelpPage } from './components/help/HelpPage';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('search');
  const [query, setQuery] = useSessionSearchState();
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [searchStatus, setSearchStatus] = useState<SearchStatus>('Idle');
  const [result, setResult] = useState<SearchResultPayload | null>(null);
  const [errorCause, setErrorCause] = useState<ErrorCause | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailure, setLastFailure] = useState<LastFailureContext | null>(null);
  const [scenario, setScenario] = useState<SimulationScenario>('normal');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const executeSearch = useCallback(async () => {
    // Prevent duplicate submission while an active search is running
    if (searchStatus === 'Searching' || searchStatus === 'ExtendedWait') {
      return;
    }

    const validationErrors = validateSearchQuery(query);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      setSearchStatus('Idle');
      return;
    }

    setErrors({});
    setErrorCause(null);
    setErrorMessage(null);
    setResult(null);
    setSearchStatus('Searching');

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const querySummary = `${query.origin} ${query.tripType === 'round-trip' ? '↔' : '→'} ${
      query.destination
    } (${formatShortDate(query.departureDate)}${
      query.tripType === 'round-trip' ? ` – ${formatShortDate(query.returnDate)}` : ''
    })`;

    try {
      const payload = await searchFlightsMock(query, scenario, controller.signal, {
        onExtendedWait: () => {
          setSearchStatus((curr) => (curr === 'Searching' ? 'ExtendedWait' : curr));
        },
      });

      if (controller.signal.aborted) return;

      setResult(payload);
      if (payload.outbound.length === 0) {
        setSearchStatus('Empty');
        setLastFailure({
          cause: 'empty',
          message: 'Jadwal penerbangan tidak ditemukan untuk rute dan tanggal pilihan.',
          querySummary,
          timestamp: new Date().toISOString(),
        });
      } else {
        setSearchStatus('Success');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }

      if (err instanceof FlightSearchError) {
        setErrorCause(err.cause);
        setErrorMessage(err.message);
        setSearchStatus(err.cause === 'timeout' ? 'Timeout' : 'Error');
        setLastFailure({
          cause: err.cause,
          message: err.message,
          querySummary,
          timestamp: new Date().toISOString(),
        });
      } else {
        const fallback =
          'Terjadi kendala sementara saat memuat jadwal penerbangan. Silakan coba kembali.';
        setErrorCause('server');
        setErrorMessage(fallback);
        setSearchStatus('Error');
        setLastFailure({
          cause: 'server',
          message: fallback,
          querySummary,
          timestamp: new Date().toISOString(),
        });
      }
    }
  }, [query, scenario, searchStatus]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeSearch();
  };

  const handleCancelSearch = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSearchStatus('Idle');
    showToast('Pencarian dibatalkan. Data input Anda tetap tersimpan.');
  };

  const handleEditSearch = () => {
    abortRef.current?.abort();
    setSearchStatus('Idle');
    setActiveTab('search');
  };

  const handleSwapRoute = () => {
    setErrors((prev) => ({ ...prev, origin: undefined, destination: undefined }));
    setQuery((prev) => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }));
    showToast('Kota asal dan tujuan ditukar.');
  };

  const handleApplyPromo = (code: string) => {
    setQuery((prev) => ({ ...prev, promoCode: code }));
    setSearchStatus('Idle');
    setActiveTab('search');
    showToast(`Kode promo ${code} diterapkan ke formulir pencarian.`);
  };

  const handleSelectTab = (tab: ActiveTab) => {
    if (tab !== 'search' && (searchStatus === 'Searching' || searchStatus === 'ExtendedWait')) {
      abortRef.current?.abort();
      setSearchStatus('Idle');
    }
    setActiveTab(tab);
  };

  const renderSearchTabContent = () => {
    if (searchStatus === 'Searching' || searchStatus === 'ExtendedWait') {
      return (
        <SearchingPage
          query={query}
          status={searchStatus}
          onCancel={handleCancelSearch}
        />
      );
    }

    if (
      searchStatus === 'Success' ||
      searchStatus === 'Empty' ||
      searchStatus === 'Error' ||
      searchStatus === 'Timeout'
    ) {
      return (
        <ResultsPage
          query={query}
          status={searchStatus}
          result={result}
          errorCause={errorCause}
          errorMessage={errorMessage}
          onRetry={() => void executeSearch()}
          onEditSearch={handleEditSearch}
          onOpenHelp={() => setActiveTab('help')}
        />
      );
    }

    return (
      <SearchFormPage
        query={query}
        errors={errors}
        isSubmitting={false}
        onChangeQuery={setQuery}
        onClearFieldError={(field) =>
          setErrors((prev) => {
            const next = { ...prev };
            delete next[field];
            return next;
          })
        }
        onSwapRoute={handleSwapRoute}
        onSubmit={handleFormSubmit}
        onOpenPromoTab={() => setActiveTab('promo')}
      />
    );
  };

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      scenario={scenario}
      onChangeScenario={(next) => {
        setScenario(next);
        showToast(`Skenario simulasi diubah ke: ${next}`);
      }}
      toastMessage={toastMessage}
      onDismissToast={() => setToastMessage(null)}
    >
      {activeTab === 'search' && renderSearchTabContent()}
      {activeTab === 'promo' && <PromoPage onApplyPromo={handleApplyPromo} />}
      {activeTab === 'help' && <HelpPage lastFailure={lastFailure} />}
    </AppShell>
  );
}
