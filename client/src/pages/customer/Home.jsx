import { Link } from 'react-router-dom';
import { useBookings } from '../../hooks';
import { fmtDate, pkr } from '../../utils';
import { Card, Empty, PageTitle, StatusBadge, VerifiedBadge } from '../../components/UI';

export default function CustomerHome() {
  const [items] = useBookings();
  return (
    <>
      <PageTitle title="My bookings" subtitle="Status changes show up here live">
        <Link to="/book" className="rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">Book a service</Link>
      </PageTitle>
      {!items ? <p className="text-ink-soft">Loading...</p> : items.length === 0 ? (
        <Empty>No bookings yet. Book your first service to get started.</Empty>
      ) : (
        <div className="space-y-3">
          {items.map((b) => (
            <Link key={b._id} to={`/bookings/${b._id}`} className="block">
              <Card className="flex flex-wrap items-center justify-between gap-3 transition hover:border-brand-300">
                <div>
                  <p className="font-semibold">{b.serviceName}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                    {b.trackingNo} · {fmtDate(b.scheduledAt)} · {b.provider?.name}
                    {b.provider?.provider?.status === 'verified' && <VerifiedBadge />}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">{pkr(b.price)}</span>
                  <StatusBadge status={b.status} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
