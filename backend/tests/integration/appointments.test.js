// TC-06 to TC-12: the life of an appointment request, from the patient to the receptionist
const { resetDatabase, closeDatabase } = require('../helpers/testDatabase');
const {
  api,
  bearer,
  login,
  registerPatient,
  nextWorkingDates,
  PATIENT,
  RECEPTIONIST,
} = require('../helpers/api');

let staff;
let patient;
let clinic; // clinic 1 works 08:00 - 14:00
let dates;

beforeAll(async () => {
  await resetDatabase();
  staff = bearer(await login(RECEPTIONIST));
  patient = bearer(await login(PATIENT));
  clinic = (await api.get('/api/v1/clinics/1')).body.clinic;
  dates = nextWorkingDates(clinic, 5);
});
afterAll(closeDatabase);

const submit = (headers, preferredDate, clinicId = 1) =>
  api.post('/api/v1/appointments').set(headers).send({ clinicId, preferredDate, notes: 'متابعة' });
const track = (headers, number) => api.get(`/api/v1/appointments/${number}`).set(headers);
const decide = (number, action, body) =>
  api.patch(`/api/v1/admin/appointments/${number}/${action}`).set(staff).send(body);

describe('Patient requests (TC-06 to TC-09)', () => {
  let number;

  test('201 with a request number and status PENDING', async () => {
    const res = await submit(patient, dates[0]);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ status: 'PENDING', preferredDate: dates[0] });
    expect(res.body.requestNumber).toMatch(/^AH-\d{4}-\d{5}$/);
    expect(res.headers.location).toBe(`/api/v1/appointments/${res.body.requestNumber}`);
    number = res.body.requestNumber;
  });

  test('409 for a duplicate, for a fourth pending request and for a wrong date', async () => {
    expect((await submit(patient, dates[0])).body.error.code).toBe('DUPLICATE_REQUEST');
    await submit(patient, dates[1]);
    await submit(patient, dates[2]);
    expect((await submit(patient, dates[3])).body.error.code).toBe('PENDING_LIMIT');
    expect((await submit(patient, '2020-01-01')).body.error.code).toBe('DATE_OUT_OF_RANGE');
  });

  test('two equal requests sent at the same moment create only one row (BR-07)', async () => {
    const other = bearer(await registerPatient('0592222222'));
    const results = await Promise.all([submit(other, dates[0]), submit(other, dates[0])]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  test('my requests are listed newest first', async () => {
    const res = await api.get('/api/v1/appointments/mine').set(patient);
    expect(res.body.requests).toHaveLength(3);
    expect(res.body.requests[2].requestNumber).toBe(number);
    expect(res.body.requests[0].clinic.name).toBe(clinic.name);
  });

  test("a patient cannot see or cancel another patient's request (404)", async () => {
    const stranger = bearer(await registerPatient('0593333333'));
    expect((await track(stranger, number)).status).toBe(404);
    const res = await api.patch(`/api/v1/appointments/${number}/cancel`).set(stranger);
    expect(res.status).toBe(404);
  });

  test('cancelling changes the status once, a second time answers 409', async () => {
    const cancel = () => api.patch(`/api/v1/appointments/${number}/cancel`).set(patient);
    expect((await cancel()).body.request.status).toBe('CANCELLED');
    expect((await cancel()).body.error.code).toBe('INVALID_STATUS');
  });

  test('a new request to an inactive clinic is refused (BR-06)', async () => {
    const setStatus = (isActive) =>
      api.patch('/api/v1/admin/clinics/2/status').set(staff).send({ isActive });
    await setStatus(false);
    expect((await submit(patient, dates[4], 2)).body.error.code).toBe('CLINIC_INACTIVE');
    await setStatus(true);
  });
});

describe('Receptionist decisions (TC-10 to TC-12)', () => {
  let pending;

  beforeAll(async () => {
    const res = await api.get('/api/v1/admin/appointments?status=PENDING').set(staff);
    pending = res.body.requests.map((r) => r.requestNumber);
  });

  test('the list shows Pending first and can be filtered and searched', async () => {
    const all = (await api.get('/api/v1/admin/appointments').set(staff)).body;
    expect(all).toMatchObject({ page: 1, pageSize: 20, total: 4 });
    expect(all.requests.map((r) => r.status)).toEqual([
      'PENDING',
      'PENDING',
      'PENDING',
      'CANCELLED',
    ]);

    const byPhone = await api.get('/api/v1/admin/appointments?q=0592222222').set(staff);
    expect(byPhone.body.requests).toHaveLength(1);
    expect(byPhone.body.requests[0].patient.fullName).toBe('New Patient');

    const byDate = await api.get(`/api/v1/admin/appointments?date=${dates[1]}`).set(staff);
    expect(byDate.body.total).toBe(1);
    expect((await api.get('/api/v1/admin/appointments?clinicId=8').set(staff)).body.total).toBe(0);
  });

  test('a patient gets 403 on the dashboard (NFR-05)', async () => {
    expect((await api.get('/api/v1/admin/appointments').set(patient)).status).toBe(403);
  });

  test('confirming needs a time inside the clinic hours, then the patient sees it', async () => {
    const [number] = pending;
    const outside = await decide(number, 'confirm', { appointmentTime: '15:00' });
    expect(outside.body.error.code).toBe('TIME_OUTSIDE_HOURS');

    const inside = await decide(number, 'confirm', { appointmentTime: '09:30', staffNote: 'هوية' });
    expect(inside.status).toBe(200);

    const seen = (await track(patient, number)).body.request;
    expect(seen).toMatchObject({
      status: 'CONFIRMED',
      appointmentTime: '09:30',
      staffNote: 'هوية',
    });
  });

  test('rejecting needs a reason, then the patient sees it', async () => {
    const number = pending[1];
    expect((await decide(number, 'reject', { reason: ' ' })).status).toBe(400);
    expect((await decide(number, 'reject', { reason: 'لا يوجد طبيب' })).status).toBe(200);
    expect((await track(patient, number)).body.request).toMatchObject({
      status: 'REJECTED',
      rejectionReason: 'لا يوجد طبيب',
    });
  });

  test('a decided request cannot be decided again (BR-08)', async () => {
    const res = await decide(pending[0], 'reject', { reason: 'خطأ' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INVALID_STATUS');
  });

  test('a clinic with requests cannot be deleted (BR-11)', async () => {
    const res = await api.delete('/api/v1/admin/clinics/1').set(staff);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CLINIC_HAS_REQUESTS');
  });
});
