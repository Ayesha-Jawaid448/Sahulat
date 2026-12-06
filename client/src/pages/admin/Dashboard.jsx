import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api';
import { useSocketEvent } from '../../context/AuthContext';
import { fmtDate, pkr } from '../../utils';
import { Btn, Card, ErrorText, PageTitle, StatusBadge, inputCls } from '../../components/UI';

const STATUSES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];

function Stat({ label, value, note, tone }) {
  return (
    <article className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase text-ink-soft">{label}</p>
        <span className={`h-2.5 w-2.5 rounded-full ${tone}`} aria-hidden="true" />
      </div>
      <p className="mt-3 text-3xl font-extrabold tabular-nums tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-xs text-ink-soft">{note}</p>
    </article>
  );
}

function Bars({ title, data, color }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <Card>
      <h3 className="mb-4 font-semibold">{title}</h3>
      {data.length === 0 && <p className="text-sm text-ink-soft">No data yet</p>}
      <div className="space-y-3">
        {data.map((d) => (
          <div key={d._id}>
            <div className="mb-1 flex justify-between text-sm"><span>{d._id}</span><span className="font-semibold">{d.count}</span></div>
            <div className="h-2 rounded-full bg-sand-100"><div className={`h-2 rounded-full ${color}`} style={{ width: `${(d.count / max) * 100}%` }} /></div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [rows, setRows] = useState(null);
  const [statsError, setStatsError] = useState('');
  const [rowsError, setRowsError] = useState('');
  const [f, setF] = useState({ q: '', status: '', category: '', area: '' });

  const loadStats = async () => {
    try { setStats((await api.get('/admin/stats')).data); setStatsError(''); }
    catch (e) { setStatsError(errMsg(e)); }
  };
  const loadRows = async () => {
    try { setRows((await api.get('/admin/bookings', { params: f })).data); setRowsError(''); }
    catch (e) { setRowsError(errMsg(e)); }
  };

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { const t = setTimeout(loadRows, 250); return () => clearTimeout(t); }, [f]);
  useSocketEvent('booking:status', () => { loadStats(); loadRows(); });

  if (!stats) return (
    <>
      <PageTitle title="Dashboard" subtitle="Marketplace overview" />
      {statsError ? (
        <Card className="max-w-xl space-y-3">
          <ErrorText>Could not load dashboard data: {statsError}. Check that the API and MongoDB are running, then retry.</ErrorText>
          <Btn onClick={loadStats}>Retry</Btn>
        </Card>
      ) : <p className="text-ink-soft">Loading dashboard...</p>}
    </>
  );
  const count = (s) => stats.byStatus.find((x) => x._id === s)?.count || 0;
  const active = stats.total - count('Completed') - count('Cancelled');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const hasFilters = Object.values(f).some(Boolean);
  const refresh = () => { loadStats(); loadRows(); };

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase text-brand-700">Sahulat / Operations</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">Marketplace overview</h1>
          <p className="mt-1 text-sm text-ink-soft">A live view of bookings and service activity.</p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Btn variant="soft" onClick={refresh}>Refresh data</Btn>
          <Link to="/providers" className="inline-flex items-center justify-center rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800">Review providers</Link>
        </div>
      </div>

      {statsError && <div className="mb-5"><ErrorText>Dashboard refresh failed: {statsError}</ErrorText></div>}
      <section aria-label="Marketplace metrics" className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total bookings" value={stats.total} note="All service requests" tone="bg-sky-500" />
        <Stat label="Active now" value={active} note="Still being fulfilled" tone="bg-amber-400" />
        <Stat label="Completed" value={count('Completed')} note="Successfully fulfilled" tone="bg-emerald-500" />
        <Stat label="Revenue · simulated" value={pkr(stats.revenue)} note="Successful wallet payments" tone="bg-rose-400" />
      </section>

      <section aria-label="Booking breakdowns" className="mb-8 grid gap-4 lg:grid-cols-3">
        <Bars title="Booking status" data={stats.byStatus} color="bg-brand-400" />
        <Bars title="Service categories" data={stats.byCategory} color="bg-sky-500" />
        <Bars title="Top service areas" data={stats.byArea.slice(0, 5)} color="bg-orange-400" />
      </section>

      <section aria-labelledby="bookings-title" className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-5 py-5 sm:px-6">
        <div>
          <h2 id="bookings-title" className="text-lg font-bold text-ink">Latest bookings</h2>
          <p className="mt-1 text-xs text-ink-soft">Newest first · up to 50 records</p>
        </div>
      <div className="grid w-full gap-2 sm:grid-cols-2 lg:w-auto lg:grid-cols-[minmax(210px,1fr)_150px_160px_150px]">
        <input aria-label="Search bookings" className={inputCls} placeholder="Search tracking or service" value={f.q} onChange={set('q')} />
        <select className={inputCls} value={f.status} onChange={set('status')}>
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={inputCls} value={f.category} onChange={set('category')}>
          <option value="">All categories</option>{stats.byCategory.map((c) => <option key={c._id}>{c._id}</option>)}
        </select>
        <select className={inputCls} value={f.area} onChange={set('area')}>
          <option value="">All areas</option>{stats.byArea.map((a) => <option key={a._id}>{a._id}</option>)}
        </select>
      </div>
      {hasFilters && <button type="button" className="text-xs font-semibold text-brand-700 hover:text-brand-800" onClick={() => setF({ q: '', status: '', category: '', area: '' })}>Clear filters</button>}
      </div>

      {rowsError && <div className="m-5"><ErrorText>Could not load bookings: {rowsError}</ErrorText><Btn variant="ghost" onClick={loadRows} className="mt-1 !px-2 !py-1">Retry</Btn></div>}
      {!rows ? rowsError ? null : <p className="px-6 py-10 text-center text-sm text-ink-soft">Loading bookings...</p> : rows.length === 0 ? <div className="px-6 py-12 text-center"><p className="font-semibold text-ink">No bookings found</p><p className="mt-1 text-sm text-ink-soft">Try changing or clearing the filters.</p></div> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-sand/70 text-xs uppercase text-ink-soft">
              <tr>{['Tracking', 'Service', 'Customer', 'Provider', 'Area', 'Price', 'Status'].map((h) => <th key={h} className="px-4 py-3 font-semibold first:pl-6 last:pr-6">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {rows.map((b) => (
                <tr key={b._id} className="transition-colors hover:bg-brand-50/50">
                  <td className="whitespace-nowrap px-4 py-3.5 pl-6 font-semibold"><Link to={`/bookings/${b._id}`} className="text-brand-700 hover:text-brand-800">{b.trackingNo}</Link></td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-medium text-ink">{b.serviceName}</td>
                  <td className="whitespace-nowrap px-4 py-3.5">{b.customer?.name || '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3.5">{b.provider?.name || 'Unassigned'}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-ink-soft">{b.area || '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums">{pkr(b.price)}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 pr-6"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </section>
    </>
  );
}
