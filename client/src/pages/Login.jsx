import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import { Btn, Card, ErrorText, Field, inputCls } from '../components/UI';

const DEMO = [
  ['Customer', 'customer@sahulat.pk', 'Customer@123'],
  ['Provider', 'provider@sahulat.pk', 'Provider@123'],
  ['Admin', 'admin@sahulat.pk', 'Admin@123'],
];

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState('');
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (d) => {
    setError('');
    try { await login(d); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-brand-50 via-sand to-sand px-4">
      <div className="w-full max-w-md">
        <h1 className="mb-1 text-center text-3xl font-bold tracking-tight text-brand-700">Sahulat</h1>
        <p className="mb-6 text-center text-sm text-ink-soft">Book trusted home and health services</p>
        <Card className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Field label="Email" error={errors.email?.message}>
              <input type="email" className={inputCls} {...register('email', { required: 'Enter your email' })} />
            </Field>
            <Field label="Password" error={errors.password?.message}>
              <input type="password" className={inputCls} {...register('password', { required: 'Enter your password' })} />
            </Field>
            <ErrorText>{error}</ErrorText>
            <Btn type="submit" disabled={isSubmitting} className="w-full">Log in</Btn>
          </form>
          <div className="border-t border-line pt-4">
            <p className="mb-2 text-xs text-ink-soft">Demo accounts, tap to fill</p>
            <div className="flex gap-2">
              {DEMO.map(([label, email, pw]) => (
                <Btn key={label} type="button" variant="soft" className="flex-1 !py-2 text-xs" onClick={() => { setValue('email', email); setValue('password', pw); }}>{label}</Btn>
              ))}
            </div>
          </div>
        </Card>
        <p className="mt-5 text-center text-sm text-ink-soft">New here? <Link to="/register" className="font-semibold text-brand-600">Create an account</Link></p>
        <p className="mt-3 text-center text-sm text-ink-soft">Just exploring? <Link to="/preview" className="font-semibold text-brand-600">Open the sample dashboard</Link></p>
      </div>
    </div>
  );
}
