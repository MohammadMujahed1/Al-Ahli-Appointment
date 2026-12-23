// US-01: POST /auth/register. The new patient is logged in at once.
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { register } from '../api/auth';
import Field from '../components/Field';
import FormError from '../components/FormError';
import { useAuth } from '../context/AuthContext';
import { todayInHebron } from '../utils/format';
import { homeOf } from '../utils/routes';
import { validateRegistration } from '../utils/validation';

const EMPTY = { fullName: '', phone: '', dateOfBirth: '', password: '', confirmPassword: '' };

export default function RegisterPage() {
  const { user, setSession } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to={location.state?.from ?? homeOf(user)} replace />;

  /** The props that every field needs, so they are not repeated five times. */
  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validateRegistration(form);
    setErrors(found);
    setServerError(null);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    try {
      const { fullName, phone, dateOfBirth, password } = form;
      setSession(await register({ fullName, phone, dateOfBirth, password }));
    } catch (error) {
      setServerError(error);
      setSending(false);
    }
  };

  return (
    <section className="container narrow">
      <h1>إنشاء حساب مريض</h1>
      <form className="form" onSubmit={onSubmit} noValidate>
        <Field label="الاسم الكامل" autoComplete="name" maxLength={100} {...field('fullName')} />
        <Field
          label="رقم الجوال"
          hint="تستخدمه لتسجيل الدخول"
          type="tel"
          inputMode="numeric"
          autoComplete="username"
          placeholder="05XXXXXXXX"
          {...field('phone')}
        />
        <Field
          label="تاريخ الميلاد"
          type="date"
          min="1900-01-01"
          max={todayInHebron()}
          autoComplete="bday"
          {...field('dateOfBirth')}
        />
        <Field
          label="كلمة المرور"
          hint="8 خانات على الأقل، فيها حرف ورقم"
          type="password"
          autoComplete="new-password"
          {...field('password')}
        />
        <Field
          label="تأكيد كلمة المرور"
          type="password"
          autoComplete="new-password"
          {...field('confirmPassword')}
        />
        <FormError error={serverError} />
        <button type="submit" className="button" disabled={sending}>
          {sending ? 'جارٍ إنشاء الحساب…' : 'إنشاء الحساب'}
        </button>
      </form>
      <p>
        لديك حساب؟{' '}
        <Link to="/login" state={location.state}>
          سجّل الدخول
        </Link>
      </p>
    </section>
  );
}
