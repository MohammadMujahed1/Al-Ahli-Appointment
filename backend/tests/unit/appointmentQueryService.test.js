const AppointmentQueryService = require('../../src/services/AppointmentQueryService');
const {
  FakeAppointmentRepository,
  sampleRequest,
} = require('../helpers/FakeAppointmentRepository');

function createService() {
  const appointmentRepository = new FakeAppointmentRepository([
    sampleRequest(),
    sampleRequest({ requestId: 2, requestNumber: 'AH-2026-00002' }),
    sampleRequest({ requestId: 3, requestNumber: 'AH-2026-00003', patientId: 8 }),
  ]);
  return new AppointmentQueryService({ appointmentRepository });
}

describe('AppointmentQueryService (US-07, US-08)', () => {
  test('a patient sees only their own requests, newest first', async () => {
    const requests = await createService().listMine(7);
    expect(requests.map((r) => r.requestNumber)).toEqual(['AH-2026-00002', 'AH-2026-00001']);
  });

  test('a patient can track their own request, without internal fields', async () => {
    const request = await createService().track('AH-2026-00001', { userId: 7, role: 'PATIENT' });
    expect(request.status).toBe('PENDING');
    expect(request).not.toHaveProperty('patient');
    expect(request).not.toHaveProperty('patientId');
  });

  test("another patient's number answers 404, the same as an unknown number", async () => {
    const patient = { userId: 7, role: 'PATIENT' };
    await expect(createService().track('AH-2026-00003', patient)).rejects.toMatchObject({
      status: 404,
    });
    await expect(createService().track('AH-2026-99999', patient)).rejects.toMatchObject({
      status: 404,
    });
  });

  test('the receptionist also sees the name and mobile number of the patient', async () => {
    const staff = { userId: 1, role: 'RECEPTIONIST' };
    const request = await createService().track('AH-2026-00003', staff);
    expect(request.patient).toEqual({ fullName: 'Test Patient', phone: '0599000001' });
  });
});
