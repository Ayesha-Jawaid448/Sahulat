import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import { openDoc } from '../../utils';
import { Btn, Card, Empty, ErrorText, PageTitle, VerifiedBadge, inputCls } from '../../components/UI';

const TABS = [['pending', 'Pending'], ['verified', 'Verified'], ['rejected', 'Rejected']];

function ProviderCard({ u, onDone }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const p = u.provider;

  const review = async (action) => {
    setError('');
    try { await api.patch(`/providers/${u._id}/review`, { action, reason }); onDone(); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="flex items-center gap-2 font-semibold">{u.name} {p.status === 'verified' && <VerifiedBadge />}</p>
          <p className="text-sm text-ink-soft">{u.email} · {p.category} · {p.area}</p>
        </div>
      </div>
      {p.bio && <p className="text-sm">{p.bio}</p>}
      <div className="flex flex-wrap gap-2">
        {p.documents.length === 0 && <span className="text-sm text-ink-soft">No documents uploaded</span>}
        {p.documents.map((d) => <Btn key={d.filename} variant="soft" className="!py-1.5 text-xs" onClick={() => openDoc(u._id, d.filename)}>{d.originalName}</Btn>)}
      </div>
      {p.status === 'rejected' && <p className="text-sm text-rose-700">Reason: {p.rejectionReason}</p>}
      <ErrorText>{error}</ErrorText>
      {p.status === 'pending' && (rejecting ? (
        <div className="flex flex-wrap gap-2">
          <input className={`${inputCls} flex-1`} placeholder="Reason for rejecting" value={reason} onChange={(e) => setReason(e.target.value)} />
          <Btn variant="danger" onClick={() => review('reject')}>Confirm reject</Btn>
          <Btn variant="ghost" onClick={() => setRejecting(false)}>Back</Btn>
        </div>
      ) : (
        <div className="flex gap-2">
          <Btn onClick={() => review('verify')}>Verify</Btn>
          <Btn variant="danger" onClick={() => setRejecting(true)}>Reject</Btn>
        </div>
      ))}
    </Card>
  );
}

export default function AdminProviders() {
  const [tab, setTab] = useState('pending');
  const [items, setItems] = useState(null);
  const load = useCallback(() => api.get('/providers', { params: { status: tab } }).then((r) => setItems(r.data)), [tab]);
  useEffect(() => { setItems(null); load(); }, [load]);

  return (
    <>
      <PageTitle title="Providers" subtitle="Check documents, then verify or reject" />
      <div className="mb-5 inline-flex gap-1 rounded-xl bg-sand-100 p-1">
        {TABS.map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === k ? 'bg-white text-brand-700 shadow-soft' : 'text-ink-soft'}`}>{label}</button>
        ))}
      </div>
      {!items ? <p className="text-ink-soft">Loading...</p> : items.length === 0 ? <Empty>No {tab} providers.</Empty> : (
        <div className="grid gap-4 lg:grid-cols-2">{items.map((u) => <ProviderCard key={u._id} u={u} onDone={load} />)}</div>
      )}
    </>
  );
}
