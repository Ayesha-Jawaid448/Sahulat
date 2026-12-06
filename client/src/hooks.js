import { useCallback, useEffect, useState } from 'react';
import api from './api';
import { useSocketEvent } from './context/AuthContext';

// Bookings list that refreshes itself whenever a live event arrives
export function useBookings() {
  const [items, setItems] = useState(null);
  const load = useCallback(() => api.get('/bookings').then((r) => setItems(r.data)), []);
  useEffect(() => { load(); }, [load]);
  useSocketEvent('booking:status', load);
  useSocketEvent('job:new', load);
  return [items, load];
}
