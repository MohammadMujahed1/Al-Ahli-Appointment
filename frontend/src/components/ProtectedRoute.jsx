// Sends visitors to the login page and keeps each role on its own pages.
// This is only for a better experience: the API checks the role again (NFR-05).
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeOf } from '../utils/routes';

export default function ProtectedRoute({ role }) {
  const { user } = useAuth();
  const location = useLocation();

  // Remember the page, so the login page can come back to it (US-06, AC4).
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={homeOf(user)} replace />;
  return <Outlet />;
}
