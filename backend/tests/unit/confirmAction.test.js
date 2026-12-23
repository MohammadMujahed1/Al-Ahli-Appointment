const ConfirmAction = require('../../src/services/requestActions/ConfirmAction');
const {
  FakeAppointmentRepository,
  sampleRequest,
} = require('../helpers/FakeAppointmentRepository');

const receptionist = { userId: 1, role: 'RECEPTIONIST' };

function confirm(request, input) {
  const appointmentRepository = new FakeAppointmentRepository([request]);
  return new ConfirmAction({ appointmentRepository }).execute(
    request.requestNumber,
    receptionist,
    input,
  );
}

describe('ConfirmAction (US-11)', () => {
  test('confirms a Pending request and saves the time, the note and the reviewer', async () => {
    const result = await confirm(sampleRequest(), {
      appointmentTime: '09:30',
      staffNote: 'Bring ID',
    });

    expect(result).toMatchObject({
      status: 'CONFIRMED',
      appointmentTime: '09:30',
      staffNote: 'Bring ID',
      reviewedBy: receptionist.userId,
    });
    expect(result.reviewedAt).toBeInstanceOf(Date);
  });

  // The clinic works 08:00 - 14:00: the first minute is inside, the closing time is not.
  test.each(['08:00', '13:59'])('accepts %s', async (appointmentTime) => {
    await expect(confirm(sampleRequest(), { appointmentTime })).resolves.toMatchObject({
      status: 'CONFIRMED',
    });
  });

  test.each(['07:59', '14:00', '20:00'])('refuses %s (BR-09)', async (appointmentTime) => {
    await expect(confirm(sampleRequest(), { appointmentTime })).rejects.toMatchObject({
      status: 409,
      code: 'TIME_OUTSIDE_HOURS',
    });
  });

  test('refuses when the clinic no longer works on that day', async () => {
    const request = sampleRequest({ preferredDate: '2026-12-28' }); // Monday
    await expect(confirm(request, { appointmentTime: '09:00' })).rejects.toMatchObject({
      code: 'CLINIC_CLOSED_ON_DAY',
    });
  });

  test.each(['CONFIRMED', 'REJECTED', 'CANCELLED'])(
    'refuses a request that is already %s (BR-08)',
    async (status) => {
      await expect(
        confirm(sampleRequest({ status }), { appointmentTime: '09:00' }),
      ).rejects.toMatchObject({ status: 409, code: 'INVALID_STATUS' });
    },
  );
});
