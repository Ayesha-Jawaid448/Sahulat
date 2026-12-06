import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api, { errMsg } from '../../api';
import { AREAS, pkr } from '../../utils';
import { Btn, Card, Empty, ErrorText, Field, PageTitle, VerifiedBadge, inputCls } from '../../components/UI';

export default function NewBooking() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [service, setService] = useState(null);
  const [providers, setProviders] = useState([]);
  const [provider, setProvider] = useState(null);
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => { api.get('/services').then((r) => setServices(r.data)); }, []);

  const pickService = async (s) => {
    setService(s); setProvider(null);
    setProviders((await api.get('/providers/verified', { params: { category: s.category } })).data);
  };

  const onSubmit = async (d) => {
    setError('');
    try {
      const { data } = await api.post('/bookings', { ...d, serviceId: service._id, providerId: provider._id });
      navigate(`/bookings/${data._id}`);
    } catch (e) { setError(errMsg(e)); }
  };

  const pick = (active) => `cursor-pointer rounded-2xl border p-4 text-left transition ${active ? 'border-brand-400 bg-brand-50 ring-4 ring-brand-100' : 'border-line bg-white hover:border-brand-300'}`;

  return (
    <>
      <PageTitle title="Book a service" subtitle="Choose a service, a verified provider, then confirm the details" />

      <h2 className="mb-3 font-semibold">1. Service</h2>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <button key={s._id} onClick={() => pickService(s)} className={pick(service?._id === s._id)}>
            <p className="font-semibold">{s.name}</p>
            <p className="text-xs text-ink-soft">{s.category} · {s.description}</p>
            <p className="mt-2 text-sm font-semibold text-brand-700">{pkr(s.price)}</p>
          </button>
        ))}
      </div>

      {service && (
        <>
          <h2 className="mb-3 font-semibold">2. Provider</h2>
          {providers.length === 0 ? <Empty>No verified providers for {service.category} yet.</Empty> : (
            <div className="mb-8 grid gap-3 sm:grid-cols-2">
              {providers.map((p) => (
                <button key={p._id} onClick={() => setProvider(p)} className={pick(provider?._id === p._id)}>
                  <p className="flex items-center gap-2 font-semibold">{p.name} <VerifiedBadge /></p>
                  <p className="text-xs text-ink-soft">{p.provider.area}</p>
                  {p.provider.bio && <p className="mt-1 text-sm text-ink-soft">{p.provider.bio}</p>}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {provider && (
        <>
          <h2 className="mb-3 font-semibold">3. Details</h2>
          <Card className="max-w-xl">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Field label="Area" error={errors.area?.message}>
                <select className={inputCls} {...register('area', { required: 'Choose your area' })}>
                  <option value="">Select area</option>
                  {AREAS.map((a) => <option key={a}>{a}</option>)}
                </select>
              </Field>
              <Field label="Full address" error={errors.address?.message}>
                <input className={inputCls} {...register('address', { required: 'Enter your address' })} />
              </Field>
              <Field label="Date and time" error={errors.scheduledAt?.message}>
                <input type="datetime-local" className={inputCls} {...register('scheduledAt', { required: 'Choose a date and time' })} />
              </Field>
              <Field label="Notes (optional)">
                <textarea rows={2} className={inputCls} {...register('notes')} />
              </Field>
              <ErrorText>{error}</ErrorText>
              <Btn type="submit" disabled={isSubmitting} className="w-full">Confirm booking · {pkr(service.price)}</Btn>
            </form>
          </Card>
        </>
      )}
    </>
  );
}
