import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../src/components/ProtectedRoute';
import { AuthProvider } from '../src/context/AuthContext';
import { saveAuth } from '../src/context/tokenStorage';

function openDashboardAs(role) {
  sessionStorage.clear();
  if (role) saveAuth({ token: 'x', user: { userId: 1, fullName: 'Test', role } });
  render(
    <MemoryRouter initialEntries={['/admin/requests']}>
      <AuthProvider>
        <Routes>
          <Route element={<ProtectedRoute role="RECEPTIONIST" />}>
            <Route path="/admin/requests" element={<p>dashboard</p>} />
          </Route>
          <Route path="/login" element={<p>login page</p>} />
          <Route path="/my-requests" element={<p>my requests</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

afterEach(cleanup);

test.each([
  [null, 'login page'],
  ['PATIENT', 'my requests'],
  ['RECEPTIONIST', 'dashboard'],
])('role %s opens the %s', (role, expected) => {
  openDashboardAs(role);
  expect(screen.getByText(expected)).toBeTruthy();
});
