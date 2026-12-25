const AppointmentService = require('../../src/services/AppointmentService');
const { FakeAppointmentRepository } = require('../helpers/FakeAppointmentRepository');

const TODAY = '2026-12-23'; // Wednesday
const PATIENT_ID = 7;

// Works on Sunday (0), Tuesday (2) and Thursday (4)
const clinic = {
  clinicId: 5,
  isActive: true,
  workingHours: [0, 2, 4].map((dayOfWeek) => ({
    dayOfWeek,
    startTime: '09:00:00',
    endTime: '13:00:00',
  })),
};

function createService({ clinics = [clinic], requests = [] } = {}) {
  return new AppointmentService({
    appointmentRepository: new FakeAppointmentRepository(requests),
    clinicRepository: { findById: async (id) => clinics.find((c) => c.clinicId === id) ?? null },
    today: () => TODAY,
  });
}

const submit = (service, preferredDate, clinicId = 5) =>
  service.submit(PATIENT_ID, { clinicId, preferredDate });

describe('AppointmentService.submit (US-06)', () => {
  test('creates a Pending request with a number (BR-04)', async () => {
    await expect(submit(createService(), '2026-12-27')).resolves.toEqual({
      requestNumber: 'AH-2026-00001',
      status: 'PENDING',
      clinicId: 5,
      preferredDate: '2026-12-27',
    });
  });

  test('accepts tomorrow and the 30th day (BR-05)', async () => {
    await expect(submit(createService(), '2026-12-24')).resolves.toBeDefined(); // tomorrow, Thursday
    const everyDay = {
      ...clinic,
      workingHours: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ dayOfWeek: d })),
    };
    await expect(
      submit(createService({ clinics: [everyDay] }), '2027-01-22'),
    ).resolves.toBeDefined();
  });

  test.each(['2026-12-22', '2026-12-23', '2027-01-23'])(
    'refuses %s: outside tomorrow to 30 days (BR-05)',
    async (date) => {
      await expect(submit(createService(), date)).rejects.toMatchObject({
        status: 409,
        code: 'DATE_OUT_OF_RANGE',
      });
    },
  );

  test('refuses a day on which the clinic is closed (BR-05)', async () => {
    await expect(submit(createService(), '2026-12-28')).rejects.toMatchObject({
      code: 'CLINIC_CLOSED_ON_DAY',
    });
  });

  test('refuses an inactive clinic (BR-06) and an unknown clinic', async () => {
    const service = createService({ clinics: [{ ...clinic, isActive: false }] });
    await expect(submit(service, '2026-12-27')).rejects.toMatchObject({ code: 'CLINIC_INACTIVE' });
    await expect(submit(service, '2026-12-27', 99)).rejects.toMatchObject({ status: 404 });
  });

  test('refuses a second active request for the same clinic and date (BR-07)', async () => {
    const service = createService();
    await submit(service, '2026-12-27');
    await expect(submit(service, '2026-12-27')).rejects.toMatchObject({
      code: 'DUPLICATE_REQUEST',
    });
  });

  test('refuses a fourth Pending request (BR-07)', async () => {
    const service = createService();
    await submit(service, '2026-12-24');
    await submit(service, '2026-12-27');
    await submit(service, '2026-12-29');
    await expect(submit(service, '2026-12-31')).rejects.toMatchObject({ code: 'PENDING_LIMIT' });
  });
});
