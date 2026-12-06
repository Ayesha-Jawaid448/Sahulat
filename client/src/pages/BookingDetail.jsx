import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth, useSocketEvent } from '../context/AuthContext';
import { NEXT_ACTION, fmtDate, pkr } from '../utils';
import { Btn, Card, ErrorText, PageTitle, StatusBadge, Timeline, VerifiedBadge } from '../components/UI';

export default function BookingDetail() {
  const { id } = useParams();
  const { user, refresh } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const payKey = useRef(crypto.randomUUID()); // one key per payment attempt (idempotency)

  const load = useCallback(() => api.get(`/bookings/${id}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e))), [id]);
  useEffect(() => { load(); }, [load]);
  useSocketEvent('booking:status', (p) => p.bookingId === id && load()); // live update

  if (error && !data) return <ErrorText>{error}</ErrorText>;
  if (!data) return <p className="text-ink-soft">Loading...</p>;
  const { booking: b, history, payment } = data;

  const move = async (status) => {
    setBusy(true); setError('');
    try { await api.patch(`/bookings/${id}/status`, { status }); await load(); if (status === 'Cancelled') refresh(); }
    catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  };

  const pay = async () => {
    setBusy(true); setError('');
    try {
      await api.post('/wallet/pay', { bookingId: id }, { headers: { 'Idempotency-Key': payKey.current } });
      payKey.current = crypto.randomUUID();
      await Promise.all([load(), refresh()]);
    } catch (e) {
      if (e.response) payKey.current = crypto.randomUUID(); // definite answer -> new attempt gets a new key
      setError(errMsg(e));
    } finally { setBusy(false); }
  };

  const next = NEXT_ACTION[b.status];
  const isCustomer = user.role === 'customer';
  const isProvider = user.role === 'provider';
  const canCancel = ['Requested', 'Accepted'].includes(b.status) && (isCustomer || isProvider);

  return (
    <>
      <PageTitle title={b.serviceName} subtitle={`Tracking number ${b.trackingNo}`}><StatusBadge status={b.status} /></PageTitle>
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          <Card>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
              <div><dt className="text-ink-soft">Customer</dt><dd className="font-medium">{b.customer?.name}</dd></div>
              <div>
                <dt className="text-ink-soft">Provider</dt>
                <dd className="flex flex-wrap items-center gap-2 font-medium">{b.provider?.name}{b.provider?.provider?.status === 'verified' && <VerifiedBadge />}</dd>
              </div>
              <div><dt className="text-ink-soft">When</dt><dd className="font-medium">{fmtDate(b.scheduledAt)}</dd></div>
              <div><dt className="text-ink-soft">Price</dt><dd className="font-medium">{pkr(b.price)}</dd></div>
              <div className="col-span-2"><dt className="text-ink-soft">Address</dt><dd className="font-medium">{b.address}, {b.area}</dd></div>
              {b.notes && <div className="col-span-2"><dt className="text-ink-soft">Notes</dt><dd>{b.notes}</dd></div>}
            </dl>
          </Card>

          <Card className="space-y-3">
            <h3 className="font-semibold">Actions</h3>
            <ErrorText>{error}</ErrorText>
            <div className="flex flex-wrap gap-2">
              {isProvider && next && <Btn disabled={busy} onClick={() => move(next[0])}>{next[1]}</Btn>}
              {canCancel && <Btn variant="danger" disabled={busy} onClick={() => move('Cancelled')}>{isProvider && b.status === 'Requested' ? 'Decline' : 'Cancel booking'}</Btn>}
              {isCustomer && !b.paid && b.status !== 'Cancelled' && <Btn disabled={busy} onClick={pay}>Pay {pkr(b.price)} from wallet</Btn>}
              {payment && <Link to={`/receipt/${b._id}`} className="rounded-xl bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-100">View receipt</Link>}
            </div>
            {b.paid && payment?.status !== 'refunded' && <p className="text-sm text-emerald-700">Paid</p>}
            {payment?.status === 'refunded' && <p className="text-sm text-ink-soft">Payment refunded to wallet</p>}
            {!isProvider && !isCustomer && <p className="text-sm text-ink-soft">Admins can view bookings but not change them.</p>}
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <h3 className="mb-4 font-semibold">Status history</h3>
          <Timeline history={history} />
        </Card>
      </div>
    </>
  );
}
