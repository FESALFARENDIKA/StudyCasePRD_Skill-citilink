import React, { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActiveTab,
  BookedTicket,
  ErrorCause,
  FlightItem,
  LastFailureContext,
  SearchQuery,
  SearchResultPayload,
  SearchStatus,
  SimulationScenario,
  ValidationErrors,
  ViewMode,
} from './types/flight';
import { useSessionSearchState } from './hooks/useSessionSearchState';
import { useRecentSearches } from './hooks/useRecentSearches';
import { useBookedTickets } from './hooks/useBookedTickets';
import { hasValidationErrors, validateSearchQuery } from './utils/validation';
import { shiftQueryDepartureDate } from './utils/booking';
import { FlightSearchError, searchFlightsMock } from './services/flightSearchService';
import { formatShortDate } from './utils/formatters';
import { AppShell } from './components/layout/AppShell';
import { SearchFormPage } from './components/search/SearchFormPage';
import { SearchingPage } from './components/status/SearchingPage';
import { ResultsPage } from './components/flights/ResultsPage';
import { CheckoutPage } from './components/booking/CheckoutPage';
import { ETicketPage } from './components/booking/ETicketPage';
import { MyTicketsPage } from './components/booking/MyTicketsPage';
import { PromoPage } from './components/promo/PromoPage';
import { HelpPage } from './components/help/HelpPage';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('search');
  const [viewMode, setViewMode] = useState<ViewMode>('mobile');
  const [query, setQuery] = useSessionSearchState();
  const { recentSearches, addRecentSearch, clearRecentSearches } = useRecentSearches();
  const { tickets, addBookedTicket } = useBookedTickets();

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [searchStatus, setSearchStatus] = useState<SearchStatus>('Idle');
  const [result, setResult] = useState<SearchResultPayload | null>(null);
  const [errorCause, setErrorCause] = useState<ErrorCause | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailure, setLastFailure] = useState<LastFailureContext | null>(null);
  const [scenario, setScenario] = useState<SimulationScenario>('normal');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [checkoutSelection, setCheckoutSelection] = useState<{
    outbound: FlightItem;
    inbound: FlightItem | null;
  } | null>(null);
  const [activeTicket, setActiveTicket] = useState<BookedTicket | null>(null);
  const [selectedMyTicket, setSelectedMyTicket] = useState<BookedTicket | null>(null);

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

  const executeSearch = useCallback(
    async (overrideQuery?: SearchQuery) => {
      if (searchStatus === 'Searching' || searchStatus === 'ExtendedWait') {
        return;
      }

      const targetQuery = overrideQuery ?? query;
      const validationErrors = validateSearchQuery(targetQuery);
      if (hasValidationErrors(validationErrors)) {
        setErrors(validationErrors);
        setSearchStatus('Idle');
        return;
      }

      addRecentSearch(targetQuery);

      setErrors({});
      setErrorCause(null);
      setErrorMessage(null);
      setResult(null);
      setCheckoutSelection(null);
      setActiveTicket(null);
      setSearchStatus('Searching');

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const querySummary = `${targetQuery.origin} ${
        targetQuery.tripType === 'round-trip' ? '↔' : '→'
      } ${targetQuery.destination} (${formatShortDate(targetQuery.departureDate)}${
        targetQuery.tripType === 'round-trip'
          ? ` – ${formatShortDate(targetQuery.returnDate)}`
          : ''
      })`;

      try {
        const payload = await searchFlightsMock(targetQuery, scenario, controller.signal, {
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
    },
    [addRecentSearch, query, scenario, searchStatus]
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeSearch();
  };

  const handleQuickChangeDate = (newDepartureDate: string) => {
    const shifted = shiftQueryDepartureDate(query, newDepartureDate);
    setQuery(shifted);
    void executeSearch(shifted);
  };

  const handleCancelSearch = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSearchStatus('Idle');
    showToast('Pencarian dibatalkan. Data input Anda tetap tersimpan.');
  };

  const handleEditSearch = () => {
    abortRef.current?.abort();
    setCheckoutSelection(null);
    setActiveTicket(null);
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
    setCheckoutSelection(null);
    setActiveTicket(null);
    setSearchStatus('Idle');
    setActiveTab('search');
    showToast(`Kode promo ${code} diterapkan ke formulir pencarian.`);
  };

  const handleSelectTab = (tab: ActiveTab) => {
    if (tab !== 'search' && (searchStatus === 'Searching' || searchStatus === 'ExtendedWait')) {
      abortRef.current?.abort();
      setSearchStatus('Idle');
    }
    if (tab !== 'tickets') {
      setSelectedMyTicket(null);
    }
    setActiveTab(tab);
  };

  const renderSearchTabContent = () => {
    if (activeTicket) {
      return (
        <ETicketPage
          ticket={activeTicket}
          onOpenMyTickets={() => {
            setActiveTicket(null);
            setCheckoutSelection(null);
            setSearchStatus('Idle');
            setSelectedMyTicket(null);
            setActiveTab('tickets');
          }}
          onNewSearch={handleEditSearch}
          onNotify={showToast}
        />
      );
    }

    if (checkoutSelection && result) {
      return (
        <CheckoutPage
          query={query}
          outboundFlight={checkoutSelection.outbound}
          inboundFlight={checkoutSelection.inbound}
          promoEvaluation={result.promoEvaluation}
          onBackToResults={() => setCheckoutSelection(null)}
          onPaymentComplete={(ticket) => {
            addBookedTicket(ticket);
            setCheckoutSelection(null);
            setActiveTicket(ticket);
            showToast(`E-Tiket ${ticket.bookingCode} berhasil diterbitkan!`);
          }}
        />
      );
    }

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
          viewMode={viewMode}
          onRetry={() => void executeSearch()}
          onEditSearch={handleEditSearch}
          onOpenHelp={() => setActiveTab('help')}
          onQuickChangeDate={handleQuickChangeDate}
          onProceedToCheckout={(outbound, inbound) =>
            setCheckoutSelection({ outbound, inbound })
          }
        />
      );
    }

    return (
      <SearchFormPage
        query={query}
        errors={errors}
        isSubmitting={false}
        viewMode={viewMode}
        recentSearches={recentSearches}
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
        onApplyRecentSearch={(q) => {
          setErrors({});
          setQuery(q);
          showToast(`Pencarian ${q.origin} → ${q.destination} dimuat.`);
        }}
        onClearRecentSearches={() => {
          clearRecentSearches();
          showToast('Riwayat pencarian dihapus.');
        }}
      />
    );
  };

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      viewMode={viewMode}
      onChangeViewMode={(mode) => {
        setViewMode(mode);
        showToast(
          mode === 'mobile'
            ? 'Tampilan beralih ke Mobile App Frame.'
            : 'Tampilan beralih ke Desktop Web.'
        );
      }}
      ticketCount={tickets.length}
      scenario={scenario}
      onChangeScenario={(next) => {
        setScenario(next);
        showToast(`Skenario simulasi diubah ke: ${next}`);
      }}
      toastMessage={toastMessage}
      onDismissToast={() => setToastMessage(null)}
    >
      {activeTab === 'search' && renderSearchTabContent()}
      {activeTab === 'tickets' &&
        (selectedMyTicket ? (
          <ETicketPage
            ticket={selectedMyTicket}
            fromMyTickets
            onBackToMyTickets={() => setSelectedMyTicket(null)}
            onOpenMyTickets={() => setSelectedMyTicket(null)}
            onNewSearch={() => {
              setSelectedMyTicket(null);
              handleEditSearch();
            }}
            onNotify={showToast}
          />
        ) : (
          <MyTicketsPage
            tickets={tickets}
            onViewTicket={(t) => setSelectedMyTicket(t)}
            onGoSearch={handleEditSearch}
            onNotify={showToast}
          />
        ))}
      {activeTab === 'promo' && <PromoPage onApplyPromo={handleApplyPromo} />}
      {activeTab === 'help' && <HelpPage lastFailure={lastFailure} />}
    </AppShell>
  );
}
