import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api, { errMsg } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { AREAS, CATEGORIES, openDoc } from '../../utils';
import { Btn, Card, ErrorText, Field, PageTitle, VerifiedBadge, inputCls } from '../../components/UI';

export default function Apply() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const p = user.provider;

  const onSubmit = async (d) => {
    setError('');
    const fd = new FormData();
    fd.append('category', d.category);
    fd.append('area', d.area);
    fd.append('bio', d.bio || '');
    [...d.documents].forEach((f) => fd.append('documents', f));
    try { await api.post('/providers/apply', fd); await refresh(); navigate('/'); } catch (e) { setError(errMsg(e)); }
  };

  const locked = ['pending', 'verified'].includes(p.status);
  return (
    <>
      <PageTitle title="My profile" subtitle="Your application and documents">
        {p.status === 'verified' && <VerifiedBadge />}
      </PageTitle>

      {locked ? (
        <Card className="max-w-xl space-y-3 text-sm">
          <p><span className="text-ink-soft">Status:</span> <span className="font-semibold capitalize">{p.status}</span></p>
          <p><span className="text-ink-soft">Category:</span> {p.category} · <span className="text-ink-soft">Area:</span> {p.area}</p>
          <div className="flex flex-wrap gap-2">
            {p.documents.map((d) => <Btn key={d.filename} variant="soft" className="!py-1.5 text-xs" onClick={() => openDoc(user._id, d.filename)}>{d.originalName}</Btn>)}
          </div>
        </Card>
      ) : (
        <Card className="max-w-xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Field label="Service category" error={errors.category?.message}>
              <select className={inputCls} {...register('category', { required: 'Choose a category' })}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Main area" error={errors.area?.message}>
              <select className={inputCls} {...register('area', { required: 'Choose an area' })}>
                <option value="">Select area</option>
                {AREAS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </Field>
            <Field label="About you (optional)"><textarea rows={3} className={inputCls} {...register('bio')} /></Field>
            <Field label="Documents (CNIC, certificates). PDF, PNG or JPG, up to 3 files" error={errors.documents?.message}>
              <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg" className={inputCls}
                {...register('documents', { validate: (f) => (f && f.length > 0) || 'Upload at least one document' })} />
            </Field>
            <ErrorText>{error}</ErrorText>
            <Btn type="submit" disabled={isSubmitting} className="w-full">Submit application</Btn>
          </form>
        </Card>
      )}
    </>
  );
}
