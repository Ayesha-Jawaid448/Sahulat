import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useSocketEvent } from '../context/AuthContext';

export default function NotificationBell() {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const box = useRef();
  const navigate = useNavigate();

  const load = useCallback(() => api.get('/notifications').then((r) => { setItems(r.data.items); setUnread(r.data.unread); }), []);
  useEffect(() => { load(); }, [load]);
  useSocketEvent('notification', load); // live: new notification arrives -> reload list + count

  useEffect(() => {
    const close = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const openItem = async (n) => {
    if (!n.read) await api.patch(`/notifications/${n._id}/read`);
    setOpen(false);
    load();
    if (n.booking) navigate(`/bookings/${n.booking}`);
  };
  const readAll = async () => { await api.patch('/notifications/read-all'); load(); };

  return (
    <div className="relative" ref={box}>
      <button onClick={() => setOpen(!open)} aria-label="Notifications" className="relative rounded-xl p-2 text-ink-soft hover:bg-sand-100">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" /></svg>
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="fixed inset-x-4 top-[6.75rem] z-30 w-auto overflow-hidden rounded-lg border border-line bg-white shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            {unread > 0 && <button onClick={readAll} className="text-xs font-semibold text-brand-600">Mark all as read</button>}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink-soft">Nothing here yet</p>}
            {items.map((n) => (
              <button key={n._id} onClick={() => openItem(n)} className={`block w-full border-b border-line/60 px-4 py-3 text-left last:border-0 hover:bg-sand ${n.read ? '' : 'bg-brand-50/60'}`}>
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-xs text-ink-soft">{n.message}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
