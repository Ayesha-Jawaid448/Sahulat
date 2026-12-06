import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { fmtDate, pkr } from '../../utils';
import { Btn, Card, Empty, ErrorText, PageTitle } from '../../components/UI';

export default function Wallet() {
  const { refresh } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => api.get('/wallet').then((r) => setData(r.data)), []);
  useEffect(() => { load(); }, [load]);

  const topup = async (amount) => {
    setError('');
    try { await api.post('/wallet/topup', { amount }); await Promise.all([load(), refresh()]); } catch (e) { setError(errMsg(e)); }
  };

  if (!data) return <p className="text-ink-soft">Loading...</p>;
  return (
    <>
      <PageTitle title="Sahulat Wallet" subtitle="Simulated balance. No real money is used." />
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="h-fit lg:col-span-2">
          <p className="text-sm text-ink-soft">Balance</p>
          <p className="mb-5 mt-1 text-3xl font-bold text-brand-700">{pkr(data.balance)}</p>
          <p className="mb-2 text-sm font-medium">Add money</p>
          <div className="flex gap-2">
            {[1000, 2000, 5000].map((a) => <Btn key={a} variant="soft" className="flex-1" onClick={() => topup(a)}>+{a.toLocaleString()}</Btn>)}
          </div>
          <div className="mt-3"><ErrorText>{error}</ErrorText></div>
        </Card>
        <div className="lg:col-span-3">
          <h2 className="mb-3 font-semibold">Payments</h2>
          {data.payments.length === 0 ? <Empty>No payments yet.</Empty> : (
            <div className="space-y-2">
              {data.payments.map((p) => (
                <Card key={p._id} className="flex items-center justify-between !p-4">
                  <div>
                    <p className="text-sm font-semibold">{p.booking?.serviceName} <span className="font-normal text-ink-soft">({p.booking?.trackingNo})</span></p>
                    <p className="text-xs text-ink-soft">{fmtDate(p.createdAt)} · {p.status}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{pkr(p.amount)}</p>
                    {p.status !== 'failed' && p.booking && <Link to={`/receipt/${p.booking._id}`} className="text-xs font-semibold text-brand-600">Receipt</Link>}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
