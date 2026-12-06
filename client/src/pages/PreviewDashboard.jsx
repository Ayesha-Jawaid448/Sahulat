import { useState } from 'react';
import { Link } from 'react-router-dom';
import { pkr } from '../utils';

const SAMPLE = [
  { tracking: 'SH-2026-0038', service: 'AC service', category: 'Home Services', customer: 'Nadia Ahmed', provider: 'Usman Raza', area: 'DHA Phase 6', amount: 3000, status: 'In Progress', time: 'Today, 11:30 AM' },
  { tracking: 'SH-2026-0037', service: 'Doctor home visit', category: 'Health', customer: 'Hamza Ali', provider: 'Dr. Sana Khan', area: 'Clifton', amount: 2500, status: 'Accepted', time: 'Today, 12:15 PM' },
  { tracking: 'SH-2026-0036', service: 'Math tutor', category: 'Tutoring', customer: 'Sara Malik', provider: 'Hira Tariq', area: 'Gulshan-e-Iqbal', amount: 1000, status: 'Requested', time: 'Today, 2:00 PM' },
  { tracking: 'SH-2026-0035', service: 'Electrician visit', category: 'Home Services', customer: 'Omar Farooq', provider: 'Kamran Shah', area: 'PECHS', amount: 1500, status: 'On the way', time: 'Today, 10:45 AM' },
  { tracking: 'SH-2026-0034', service: 'Lab sample pickup', category: 'Health', customer: 'Amina Yusuf', provider: 'Dr. Sana Khan', area: 'Defence View', amount: 900, status: 'Completed', time: 'Yesterday, 4:20 PM' },
  { tracking: 'SH-2026-0033', service: 'Home deep cleaning', category: 'Home Services', customer: 'Bilal Qureshi', provider: 'Kamran Shah', area: 'North Nazimabad', amount: 4500, status: 'Completed', time: 'Yesterday, 1:00 PM' },
];

const STATUS = {
  Requested: 'bg-citrus-100 text-citrus-600',
  Accepted: 'bg-sky-100 text-sky-800',
  'On the way': 'bg-orange-100 text-orange-800',
  'In Progress': 'bg-brand-100 text-brand-700',
  Completed: 'bg-emerald-100 text-emerald-800',
};

const VOLUME = [
  { label: 'Home services', value: 48, color: 'bg-brand-500' },
  { label: 'Health', value: 31, color: 'bg-sky-500' },
  { label: 'Tutoring', value: 21, color: 'bg-citrus-400' },
];

function Metric({ label, value, note, accent }) {
  return (
    <div className="min-w-0 border-b border-line px-5 py-5 last:border-0 sm:border-b-0 sm:border-r sm:last:border-0">
      <p className="text-sm font-medium text-ink-soft">{label}</p>
      <p className={`mt-2 text-2xl font-extrabold tabular-nums ${accent || 'text-ink'}`}>{value}</p>
      <p className="mt-1 text-xs text-ink-soft">{note}</p>
    </div>
  );
}

export default function PreviewDashboard() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const rows = SAMPLE.filter((item) => {
    const text = `${item.tracking} ${item.service} ${item.customer} ${item.provider} ${item.area}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (!status || item.status === status) && (!category || item.category === category);
  });

  return (
    <div className="min-h-screen bg-sand">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Sahulat home">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-700 text-sm font-extrabold text-white">S</span>
            <span className="text-lg font-extrabold tracking-tight text-brand-800">sahulat</span>
            <span className="hidden border-l border-line pl-3 text-sm font-medium text-ink-soft sm:inline">Marketplace</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-md bg-citrus-100 px-2.5 py-1.5 text-xs font-bold uppercase text-citrus-600 sm:inline-flex">Preview · sample data</span>
            <Link to="/login" className="rounded-lg bg-brand-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-800">Log in</Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase text-brand-700">
              <span className="h-2 w-2 rounded-full bg-citrus-400" /> Admin workspace
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Marketplace overview</h1>
            <p className="mt-1 text-sm text-ink-soft">A snapshot of service activity across Karachi.</p>
          </div>
          <div className="rounded-lg border border-citrus-400/40 bg-citrus-100/70 px-3.5 py-2.5 text-xs text-citrus-600 sm:max-w-sm">
            <strong className="font-bold">Preview only.</strong> Figures and bookings below are illustrative, not live platform data.
          </div>
        </div>

        <section aria-label="Sample marketplace metrics" className="mb-6 grid overflow-hidden rounded-lg border border-line bg-white shadow-soft sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Bookings this month" value="1,284" note="Across all service categories" />
          <Metric label="Active bookings" value="86" note="Currently being fulfilled" accent="text-brand-700" />
          <Metric label="Verified providers" value="142" note="Available in 8 service areas" accent="text-sky-700" />
          <Metric label="Simulated revenue" value={pkr(2468500)} note="Successful wallet payments" accent="text-citrus-600" />
        </section>

        <section className="mb-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-lg border border-line bg-white p-5 shadow-soft sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div><h2 className="font-bold text-ink">Booking activity</h2><p className="mt-1 text-xs text-ink-soft">Illustrative weekly volume</p></div>
              <span className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">This week</span>
            </div>
            <div className="flex h-40 items-end gap-3 border-b border-line pb-2 sm:gap-5">
              {[42, 63, 54, 78, 60, 92, 72].map((height, index) => (
                <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <div className={`w-full max-w-10 rounded-t-sm ${index === 5 ? 'bg-citrus-400' : 'bg-brand-200'}`} style={{ height: `${height}%` }} />
                  <span className="text-[11px] text-ink-soft">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-line bg-white p-5 shadow-soft sm:p-6">
            <h2 className="font-bold text-ink">Bookings by category</h2>
            <p className="mb-5 mt-1 text-xs text-ink-soft">Share of sample requests</p>
            <div className="space-y-4">
              {VOLUME.map((item) => (
                <div key={item.label}>
                  <div className="mb-1.5 flex justify-between text-sm"><span className="font-medium text-ink">{item.label}</span><span className="tabular-nums text-ink-soft">{item.value}%</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-sand-100"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.value}%` }} /></div>
                </div>
              ))}
            </div>
            <div className="mt-5 border-t border-line pt-4 text-xs text-ink-soft">Top area <span className="float-right font-semibold text-ink">DHA · 24%</span></div>
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <div><h2 className="font-bold text-ink">Recent bookings</h2><p className="mt-1 text-xs text-ink-soft">Sample records · {rows.length} shown</p></div>
            <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-[minmax(190px,1fr)_160px_170px]">
              <input aria-label="Search sample bookings" className="min-w-0 rounded-md border border-line px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" placeholder="Search bookings" value={query} onChange={(e) => setQuery(e.target.value)} />
              <select aria-label="Filter by status" className="rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">All statuses</option>{Object.keys(STATUS).map((value) => <option key={value}>{value}</option>)}
              </select>
              <select aria-label="Filter by category" className="rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All categories</option><option>Home Services</option><option>Health</option><option>Tutoring</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-sand/80 text-xs uppercase text-ink-soft">
                <tr>{['Tracking no.', 'Service', 'Customer / provider', 'Area', 'Schedule', 'Amount', 'Status'].map((label) => <th key={label} className="px-4 py-3 font-semibold first:pl-6 last:pr-6">{label}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {rows.map((item) => (
                  <tr key={item.tracking} className="transition-colors hover:bg-brand-50/40">
                    <td className="whitespace-nowrap px-4 py-3.5 pl-6 font-semibold text-brand-700">{item.tracking}</td>
                    <td className="whitespace-nowrap px-4 py-3.5"><span className="font-semibold text-ink">{item.service}</span><span className="mt-0.5 block text-xs text-ink-soft">{item.category}</span></td>
                    <td className="whitespace-nowrap px-4 py-3.5"><span className="font-medium text-ink">{item.customer}</span><span className="mt-0.5 block text-xs text-ink-soft">{item.provider}</span></td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-ink-soft">{item.area}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-ink-soft">{item.time}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums">{pkr(item.amount)}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 pr-6"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[item.status]}`}>{item.status}</span></td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan="7" className="px-6 py-12 text-center text-sm text-ink-soft">No sample bookings match those filters.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <p className="mt-4 text-center text-xs text-ink-soft">Sahulat platform preview · Sample data is for interface demonstration only.</p>
      </main>
    </div>
  );
}