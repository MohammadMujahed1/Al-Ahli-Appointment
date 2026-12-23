import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { getClinics } from '../src/api/clinics';
import { AuthProvider } from '../src/context/AuthContext';
import ClinicsPage from '../src/pages/ClinicsPage';

vi.mock('../src/api/clinics'); // no server is needed: getClinics is a fake function here

const clinic = {
  clinicId: 5,
  name: 'عيادة القلب',
  description: 'فحص القلب',
  location: 'الطابق الأرضي',
  workingHours: [{ dayOfWeek: 0, startTime: '09:00', endTime: '13:00' }],
};

const renderPage = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <ClinicsPage />
      </AuthProvider>
    </MemoryRouter>,
  );

afterEach(cleanup);

test('shows each clinic with its hours and a link to the request form (US-04)', async () => {
  getClinics.mockResolvedValue([clinic]);
  renderPage();
  expect(await screen.findByText('عيادة القلب')).toBeTruthy();
  expect(screen.getByText('من 9:00 صباحاً إلى 1:00 مساءً')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'اطلب موعداً' }).getAttribute('href')).toBe(
    '/requests/new/5',
  );
});

test('choosing a day asks the API for that day only (US-05)', async () => {
  getClinics.mockResolvedValue([]);
  renderPage();
  fireEvent.click(screen.getByRole('button', { name: 'الاثنين' }));
  await waitFor(() => expect(getClinics).toHaveBeenLastCalledWith({ search: undefined, day: 1 }));
  expect(await screen.findByText(/لا توجد عيادة مطابقة/)).toBeTruthy();
});

test('a failed request shows a message and a retry button', async () => {
  getClinics.mockRejectedValueOnce(new Error('Network Error')).mockResolvedValue([clinic]);
  renderPage();
  fireEvent.click(await screen.findByRole('button', { name: 'إعادة المحاولة' }));
  expect(await screen.findByText('عيادة القلب')).toBeTruthy();
});
