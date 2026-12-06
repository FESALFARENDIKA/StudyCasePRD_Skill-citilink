import { useCallback, useEffect, useState } from 'react';
import type { BookedTicket } from '../types/flight';

const STORAGE_KEY = 'citilink_booked_tickets_v1';

export function useBookedTickets() {
  const [tickets, setTickets] = useState<BookedTicket[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as BookedTicket[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
    } catch {
      // Ignore storage write errors
    }
  }, [tickets]);

  const addBookedTicket = useCallback((ticket: BookedTicket) => {
    setTickets((prev) => [ticket, ...prev]);
  }, []);

  return { tickets, addBookedTicket };
}
