const RejectAction = require('../../src/services/requestActions/RejectAction');
const {
  FakeAppointmentRepository,
  sampleRequest,
} = require('../helpers/FakeAppointmentRepository');

const receptionist = { userId: 1, role: 'RECEPTIONIST' };

function reject(request, reason) {
  const appointmentRepository = new FakeAppointmentRepository([request]);
  return new RejectAction({ appointmentRepository }).execute(request.requestNumber, receptionist, {
    reason,
  });
}

describe('RejectAction (US-12)', () => {
  test('rejects a Pending request and saves the reason and the reviewer', async () => {
    const result = await reject(sampleRequest(), '  The doctor is on leave  ');

    expect(result).toMatchObject({
      status: 'REJECTED',
      rejectionReason: 'The doctor is on leave',
      reviewedBy: receptionist.userId,
    });
  });

  test.each([undefined, '', '   '])('refuses an empty reason: %p (BR-09)', async (reason) => {
    const request = sampleRequest();
    await expect(reject(request, reason)).rejects.toMatchObject({ status: 400 });
    expect(request.status).toBe('PENDING');
  });

  test('refuses a request that is no longer Pending (BR-08)', async () => {
    await expect(reject(sampleRequest({ status: 'CANCELLED' }), 'Late')).rejects.toMatchObject({
      status: 409,
      code: 'INVALID_STATUS',
    });
  });
});
