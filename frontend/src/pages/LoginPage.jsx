// US-02: POST /auth/login. A patient goes to My Requests, the receptionist to the dashboard.
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { login } from '../api/auth';
import Field from '../components/Field';
import FormError from '../components/FormError';
import { useAuth } from '../context/AuthContext';
import { homeOf } from '../utils/routes';
import { validateLogin } from '../utils/validation';

export default function LoginPage() {
  const { user, setSession } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ phone: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [sending, setSending] = useState(false);

  // Logged in: go back to the page that asked for the login, or to the user's home page.
  if (user) return <Navigate to={location.state?.from ?? homeOf(user)} replace />;

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validateLogin(form);
    setErrors(found);
    setServerError(null);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    try {
      setSession(await login(form));
    } catch (error) {
      setServerError(error);
      setSending(false);
    }
  };

  return (
    <section className="container narrow">
      <h1>تسجيل الدخول</h1>
      {location.state?.from && <p>سجّل الدخول أولاً، ثم نعيدك إلى الصفحة التي طلبتها.</p>}
      <form className="form" onSubmit={onSubmit} noValidate>
        <Field
          label="رقم الجوال"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="username"
          placeholder="05XXXXXXXX"
          value={form.phone}
          onChange={onChange}
          error={errors.phone}
        />
        <Field
          label="كلمة المرور"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={onChange}
          error={errors.password}
        />
        <FormError error={serverError} />
        <button type="submit" className="button" disabled={sending}>
          {sending ? 'جارٍ الدخول…' : 'تسجيل الدخول'}
        </button>
      </form>
      <p>
        ليس لديك حساب؟{' '}
        <Link to="/register" state={location.state}>
          أنشئ حساباً
        </Link>
      </p>
    </section>
  );
}
