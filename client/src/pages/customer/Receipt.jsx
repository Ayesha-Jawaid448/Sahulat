import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { errMsg } from '../../api';
import { fmtDate, pkr } from '../../utils';
import { Btn, Card, ErrorText } from '../../components/UI';

export default function Receipt() {
  const { bookingId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/wallet/receipt/${bookingId}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e))); }, [bookingId]);

  if (error) return <ErrorText>{error}</ErrorText>;
  if (!data) return <p className="text-ink-soft">Loading...</p>;
  const { booking: b, payment: p } = data;
  const rows = [
    ['Receipt no.', p.receiptNo], ['Tracking no.', b.trackingNo], ['Service', b.serviceName],
    ['Customer', b.customer?.name], ['Provider', b.provider?.name], ['Paid on', fmtDate(p.createdAt)], ['Method', 'Sahulat Wallet'],
  ];
  return (
    <Card className="mx-auto max-w-md">
      <div className="mb-5 text-center">
        <p className="text-sm font-semibold text-brand-700">Sahulat</p>
        <h1 className="text-2xl font-bold">{p.status === 'refunded' ? 'Refunded' : 'Payment received'}</h1>
        <p className="mt-2 text-3xl font-bold text-brand-700">{pkr(p.amount)}</p>
      </div>
      <dl className="divide-y divide-line text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between py-2.5"><dt className="text-ink-soft">{k}</dt><dd className="font-medium">{v}</dd></div>
        ))}
      </dl>
      <Btn variant="soft" className="mt-5 w-full" onClick={() => window.print()}>Print receipt</Btn>
    </Card>
  );
}
