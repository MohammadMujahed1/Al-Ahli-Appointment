const CancelAction = require('../../src/services/requestActions/CancelAction');
const {
  FakeAppointmentRepository,
  sampleRequest,
} = require('../helpers/FakeAppointmentRepository');

const owner = { userId: 7, role: 'PATIENT' };

function cancel(request, { user = owner, today = '2026-12-23' } = {}) {
  const appointmentRepository = new FakeAppointmentRepository([request]);
  return new CancelAction({ appointmentRepository, today: () => today }).execute(
    request.requestNumber,
    user,
  );
}

describe('CancelAction (US-09)', () => {
  test.each(['PENDING', 'CONFIRMED'])('cancels a %s request', async (status) => {
    await expect(cancel(sampleRequest({ status }))).resolves.toMatchObject({ status: 'CANCELLED' });
  });

  test.each(['REJECTED', 'CANCELLED'])('refuses a %s request', async (status) => {
    await expect(cancel(sampleRequest({ status }))).rejects.toMatchObject({
      code: 'INVALID_STATUS',
    });
  });

  test('is allowed on the day before and refused on the day itself (BR-10)', async () => {
    await expect(cancel(sampleRequest(), { today: '2026-12-26' })).resolves.toBeDefined();
    await expect(cancel(sampleRequest(), { today: '2026-12-27' })).rejects.toMatchObject({
      status: 409,
      code: 'TOO_LATE_TO_CANCEL',
    });
  });

  test("another patient's request answers 404", async () => {
    const stranger = { userId: 8, role: 'PATIENT' };
    await expect(cancel(sampleRequest(), { user: stranger })).rejects.toMatchObject({
      status: 404,
    });
  });
});
