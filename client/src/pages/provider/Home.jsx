import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../hooks';
import { NEXT_ACTION, fmtDate, pkr } from '../../utils';
import { Btn, Card, Empty, ErrorText, PageTitle, StatusBadge, VerifiedBadge } from '../../components/UI';

function JobCard({ b, onMove, busy }) {
  const next = NEXT_ACTION[b.status];
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <Link to={`/bookings/${b._id}`} className="min-w-0 flex-1">
        <p className="font-semibold">{b.serviceName} <span className="font-normal text-ink-soft">· {pkr(b.price)}</span></p>
        <p className="text-sm text-ink-soft">{b.trackingNo} · {b.customer?.name} · {b.area} · {fmtDate(b.scheduledAt)}</p>
      </Link>
      <div className="flex items-center gap-2">
        <StatusBadge status={b.status} />
        {next && <Btn disabled={busy} onClick={() => onMove(b._id, next[0])} className="!py-2">{next[1]}</Btn>}
        {b.status === 'Requested' && <Btn variant="danger" disabled={busy} onClick={() => onMove(b._id, 'Cancelled')} className="!py-2">Decline</Btn>}
      </div>
    </Card>
  );
}

export default function ProviderHome() {
  const { user } = useAuth();
  const [items, load] = useBookings();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const status = user.provider.status;

  const move = async (id, s) => {
    setBusy(true); setError('');
    try { await api.patch(`/bookings/${id}/status`, { status: s }); await load(); } catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  };

  if (status !== 'verified') {
    const text = {
      none: 'Apply with your documents so an admin can verify you. Customers can only book verified providers.',
      pending: 'Your application is with the admin. You will get a notification once it is reviewed.',
      rejected: `Your application was not approved: ${user.provider.rejectionReason}. You can apply again with updated documents.`,
    }[status];
    return (
      <>
        <PageTitle title={`Welcome, ${user.name}`} />
        <Card className="max-w-xl space-y-4">
          <p className="text-sm">{text}</p>
          {status !== 'pending' && <Link to="/apply" className="inline-block rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">Apply now</Link>}
        </Card>
      </>
    );
  }

  const active = items?.filter((b) => !['Completed', 'Cancelled'].includes(b.status)) || [];
  const past = items?.filter((b) => ['Completed', 'Cancelled'].includes(b.status)) || [];
  return (
    <>
      <PageTitle title="Jobs" subtitle="New requests appear here instantly"><VerifiedBadge /></PageTitle>
      <ErrorText>{error}</ErrorText>
      {!items ? <p className="text-ink-soft">Loading...</p> : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 font-semibold">Active</h2>
            {active.length === 0 ? <Empty>No active jobs. New requests will pop up here.</Empty> : <div className="space-y-3">{active.map((b) => <JobCard key={b._id} b={b} onMove={move} busy={busy} />)}</div>}
          </section>
          {past.length > 0 && (
            <section>
              <h2 className="mb-3 font-semibold">Past</h2>
              <div className="space-y-3">{past.map((b) => <JobCard key={b._id} b={b} onMove={move} busy={busy} />)}</div>
            </section>
          )}
        </div>
      )}
    </>
  );
}
