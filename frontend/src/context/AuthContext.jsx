// Holds the logged-in user for the whole website.
//   setSession({ token, user })  after login or registration (US-01, US-02)
//   logout()                     deletes the token from the browser (US-03)
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearAuth, loadAuth, saveAuth } from './tokenStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadAuth); // { token, user } or null

  // api/client.js sends this event when the server answers 401 to a logged-in user.
  useEffect(() => {
    const onExpired = () => {
      clearAuth();
      setAuth(null);
    };
    window.addEventListener('session-expired', onExpired);
    return () => window.removeEventListener('session-expired', onExpired);
  }, []);

  const value = useMemo(
    () => ({
      user: auth?.user ?? null,
      setSession(next) {
        saveAuth(next);
        setAuth(next);
      },
      logout() {
        clearAuth();
        setAuth(null);
      },
    }),
    [auth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
