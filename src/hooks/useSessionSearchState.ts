import { useEffect, useState } from 'react';
import type { SearchQuery } from '../types/flight';
import { addDaysIso, getTodayIsoDate } from '../utils/validation';

const STORAGE_KEY = 'citilink_search_query_v1';

export function createDefaultSearchQuery(): SearchQuery {
  const today = getTodayIsoDate();
  return {
    tripType: 'round-trip',
    origin: 'SUB',
    destination: 'CGK',
    departureDate: addDaysIso(today, 3),
    returnDate: '', // Intentionally empty by default or user-editable to easily test PP validation!
    passengers: { adult: 1, child: 0, infant: 0 },
    promoCode: '',
  };
}

export function useSessionSearchState() {
  const [query, setQuery] = useState<SearchQuery>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SearchQuery;
        if (parsed && parsed.origin && parsed.passengers) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return createDefaultSearchQuery();
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(query));
    } catch {
      // Ignore storage errors
    }
  }, [query]);

  return [query, setQuery] as const;
}
