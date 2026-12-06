export const inputCls =
  'w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-ink-soft/60 focus:border-brand-500 focus:ring-4 focus:ring-brand-100';

export const Card = ({ className = '', children }) => (
  <div className={`rounded-lg border border-line bg-white p-5 shadow-soft ${className}`}>{children}</div>
);

const variants = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 hover:shadow-soft active:translate-y-px',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100 active:translate-y-px',
  danger: 'bg-rose-50 text-rose-700 hover:bg-rose-100 active:translate-y-px',
  ghost: 'text-ink-soft hover:bg-sand-100',
};
export const Btn = ({ variant = 'primary', className = '', ...p }) => (
  <button
    {...p}
    className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
  />
);

export const Field = ({ label, error, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium">{label}</span>
    {children}
    {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
  </label>
);

export const PageTitle = ({ title, subtitle, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
    </div>
    {children}
  </div>
);

export const ErrorText = ({ children }) =>
  children ? <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{children}</p> : null;

export const Empty = ({ children }) => (
  <div className="rounded-lg border border-dashed border-line bg-white/75 px-6 py-10 text-center text-sm text-ink-soft">{children}</div>
);

const statusStyles = {
  Requested: 'bg-amber-100 text-amber-800',
  Accepted: 'bg-sky-100 text-sky-800',
  'On the way': 'bg-violet-100 text-violet-800',
  'In Progress': 'bg-brand-100 text-brand-700',
  Completed: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-100 text-rose-700',
};
export const StatusBadge = ({ status }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status] || 'bg-sand-100'}`}>{status}</span>
);

export const VerifiedBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700">
    <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-7.4 7.4a1 1 0 01-1.4 0L3.3 9.5a1 1 0 011.4-1.4l3.9 3.9 6.7-6.7a1 1 0 011.4 0z" clipRule="evenodd" /></svg>
    Verified
  </span>
);

export function Timeline({ history }) {
  return (
    <ol className="space-y-4">
      {history.map((h, i) => (
        <li key={h._id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className={`mt-1 h-3 w-3 rounded-full ${i === history.length - 1 ? 'bg-brand-500 ring-4 ring-brand-100' : 'bg-brand-200'}`} />
            {i < history.length - 1 && <span className="mt-1 w-px flex-1 bg-line" />}
          </div>
          <div className="pb-1">
            <p className="text-sm font-semibold">{h.status}</p>
            <p className="text-xs text-ink-soft">
              {new Date(h.createdAt).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}
              {h.changedBy && ` · ${h.changedBy.name}`}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
