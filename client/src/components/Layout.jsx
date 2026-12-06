import { useRef, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth, useSocketEvent } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { pkr } from '../utils';

const LINKS = {
  customer: [['/', 'My bookings'], ['/book', 'Book a service'], ['/wallet', 'Wallet']],
  provider: [['/', 'Jobs'], ['/apply', 'My profile']],
  admin: [['/', 'Dashboard'], ['/providers', 'Providers']],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const [toast, setToast] = useState(null);
  const timer = useRef();
  const initials = user.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  useSocketEvent('notification', (n) => {
    setToast(n);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4500);
  });

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line/90 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-5 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Sahulat home">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-700 text-sm font-extrabold text-white shadow-soft">S</span>
            <span className="text-lg font-extrabold tracking-tight text-brand-800">sahulat</span>
          </Link>
          <nav aria-label="Primary navigation" className="hidden h-full items-center gap-1 sm:flex">
            {LINKS[user.role].map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `relative flex h-full items-center px-3 text-sm font-semibold transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-t-full after:transition-colors ${isActive ? 'text-brand-700 after:bg-citrus-400' : 'text-ink-soft hover:text-ink after:bg-transparent'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            {user.role === 'customer' && <Link to="/wallet" className="hidden rounded-lg border border-brand-100 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-800 transition hover:border-brand-200 sm:block sm:text-sm">{pkr(user.walletBalance)}</Link>}
            <NotificationBell />
            <span className="hidden h-8 w-8 place-items-center rounded-full bg-citrus-100 text-xs font-bold text-citrus-600 sm:grid">{initials}</span>
            <span className="hidden max-w-32 truncate text-sm font-semibold text-ink sm:block">{user.name}</span>
            <button onClick={logout} className="rounded-lg px-2.5 py-2 text-sm font-semibold text-ink-soft transition hover:bg-sand-100 hover:text-ink">Log out</button>
          </div>
        </div>
        <nav aria-label="Mobile navigation" className="flex gap-1 overflow-x-auto border-t border-line/70 px-4 py-1.5 sm:hidden">
          {LINKS[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `shrink-0 rounded-md px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-sand'}`}>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="app-main mx-auto min-h-[calc(100vh-4rem)] max-w-7xl px-4 py-7 sm:px-6 sm:py-9"><Outlet /></main>

      {toast && (
        <div role="status" className="fixed inset-x-4 bottom-4 z-40 rounded-lg border border-brand-200 bg-white p-4 shadow-lift sm:inset-x-auto sm:right-5 sm:w-80">
          <p className="text-sm font-semibold text-brand-700">{toast.title}</p>
          <p className="text-xs text-ink-soft">{toast.message}</p>
        </div>
      )}
    </div>
  );
}
