// Header, navigation for the current role, and the notice that this is a student project.
import { startTransition } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LINKS = {
  VISITOR: [
    ['/', 'العيادات'],
    ['/login', 'تسجيل الدخول'],
    ['/register', 'إنشاء حساب'],
  ],
  PATIENT: [
    ['/', 'العيادات'],
    ['/my-requests', 'طلباتي'],
  ],
  RECEPTIONIST: [
    ['/admin/requests', 'الطلبات'],
    ['/admin/clinics', 'العيادات'],
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/');
    // React Router changes the page inside a transition. Logging out in a transition as well
    // applies both together; otherwise ProtectedRoute would send the user to /login first.
    startTransition(logout);
  };

  return (
    <>
      <p className="demo-notice">
        مشروع جامعي للتدريب، وليس الموقع الرسمي للمستشفى الأهلي. لا تُدخل معلومات حقيقية.
      </p>
      <header className="app-header">
        <div className="container app-header-row">
          <Link to="/" className="brand">
            <img src="/favicon.svg" alt="" width="36" height="36" />
            <span>
              مواعيد العيادات
              <small>المستشفى الأهلي، الخليل</small>
            </span>
          </Link>
          <nav className="nav" aria-label="القائمة الرئيسية">
            {LINKS[user?.role ?? 'VISITOR'].map(([to, label]) => (
              <NavLink key={to} to={to} end>
                {label}
              </NavLink>
            ))}
            {user && (
              <button type="button" className="nav-logout" onClick={handleLogout}>
                تسجيل الخروج
              </button>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="app-footer">
        <div className="container">
          مشروع مختبر هندسة البرمجيات، جامعة بوليتكنك فلسطين. ساعات العيادات المعروضة بيانات
          تجريبية.
        </div>
      </footer>
    </>
  );
}
