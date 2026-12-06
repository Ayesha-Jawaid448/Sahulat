import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import { Btn, Card, ErrorText, Field, inputCls } from '../components/UI';

export default function Register() {
  const { register: signup } = useAuth();
  const [error, setError] = useState('');
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: { role: 'customer' } });
  const role = watch('role');

  const onSubmit = async (d) => {
    setError('');
    try { await signup(d); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-brand-50 via-sand to-sand px-4 py-10">
      <div className="w-full max-w-md">
        <h1 className="mb-6 text-center text-3xl font-bold tracking-tight text-brand-700">Create your account</h1>
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-sand-100 p-1">
              {['customer', 'provider', 'admin'].map((r) => (
                <label key={r} className="cursor-pointer">
                  <input type="radio" value={r} className="peer sr-only" {...register('role')} />
                  <span className="block rounded-lg py-2 text-center text-sm font-medium capitalize text-ink-soft peer-checked:bg-white peer-checked:text-brand-700 peer-checked:shadow-soft">{r}</span>
                </label>
              ))}
            </div>
            <Field label="Full name" error={errors.name?.message}>
              <input className={inputCls} {...register('name', { required: 'Enter your name' })} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <input type="email" className={inputCls} {...register('email', { required: 'Enter your email' })} />
            </Field>
            <Field label="Password" error={errors.password?.message}>
              <input type="password" className={inputCls} {...register('password', { required: 'Enter a password', minLength: { value: 6, message: 'Use at least 6 characters' } })} />
            </Field>
            {role === 'admin' && (
              <Field label="Admin invite code" error={errors.inviteCode?.message}>
                <input className={inputCls} {...register('inviteCode', { required: 'Admins need an invite code' })} />
              </Field>
            )}
            <ErrorText>{error}</ErrorText>
            <Btn type="submit" disabled={isSubmitting} className="w-full">Create account</Btn>
          </form>
        </Card>
        <p className="mt-5 text-center text-sm text-ink-soft">Already registered? <Link to="/login" className="font-semibold text-brand-600">Log in</Link></p>
      </div>
    </div>
  );
}
