import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { submitRequest } from '../src/api/appointments';
import { getClinic } from '../src/api/clinics';
import NewRequestPage from '../src/pages/patient/NewRequestPage';

vi.mock('../src/api/clinics');
vi.mock('../src/api/appointments');

afterEach(cleanup);

test('sending without a day explains what is missing and sends nothing (US-06)', async () => {
  getClinic.mockResolvedValue({
    clinicId: 5,
    name: 'عيادة القلب',
    location: 'الطابق الأرضي',
    workingHours: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
      dayOfWeek,
      startTime: '09:00',
      endTime: '13:00',
    })),
  });
  render(
    <MemoryRouter initialEntries={['/requests/new/5']}>
      <Routes>
        <Route path="/requests/new/:clinicId" element={<NewRequestPage />} />
      </Routes>
    </MemoryRouter>,
  );

  fireEvent.click(await screen.findByRole('button', { name: 'إرسال الطلب' }));
  expect(screen.getByText(/لم تختر يوماً بعد/)).toBeTruthy();
  expect(submitRequest).not.toHaveBeenCalled();

  fireEvent.click(screen.getAllByRole('button', { name: /202\d/ })[0]); // the first day
  expect(screen.queryByText(/لم تختر يوماً بعد/)).toBeNull();
});
