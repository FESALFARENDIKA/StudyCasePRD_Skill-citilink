import { useCallback, useEffect, useState } from 'react';
import type { SearchQuery } from '../types/flight';

const STORAGE_KEY = 'citilink_recent_searches_v1';
const MAX_ITEMS = 4;

export function useRecentSearches() {
  const [recentSearches, setRecentSearches] = useState<SearchQuery[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SearchQuery[];
        if (Array.isArray(parsed)) return parsed.slice(0, MAX_ITEMS);
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recentSearches));
    } catch {
      // Ignore storage write errors
    }
  }, [recentSearches]);

  const addRecentSearch = useCallback((q: SearchQuery) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) =>
          !(
            item.tripType === q.tripType &&
            item.origin === q.origin &&
            item.destination === q.destination &&
            item.departureDate === q.departureDate &&
            item.returnDate === q.returnDate
          )
      );
      return [q, ...filtered].slice(0, MAX_ITEMS);
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  return { recentSearches, addRecentSearch, clearRecentSearches };
}
