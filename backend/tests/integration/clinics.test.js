// TC-04, TC-05, TC-13, TC-14: clinics, including the full CRUD life cycle
const { resetDatabase, closeDatabase } = require('../helpers/testDatabase');
const { api, bearer, login, PATIENT, RECEPTIONIST } = require('../helpers/api');

const newClinic = {
  name: 'عيادة العيون',
  description: 'فحص النظر',
  location: 'الطابق الأول',
  workingHours: [
    { dayOfWeek: 0, startTime: '08:00', endTime: '12:00' },
    { dayOfWeek: 5, startTime: '10:00', endTime: '12:00' },
  ],
};

let staff;
beforeAll(async () => {
  await resetDatabase();
  staff = bearer(await login(RECEPTIONIST));
});
afterAll(closeDatabase);

const publicNames = async (query = '') =>
  (await api.get(`/api/v1/clinics${query}`)).body.clinics.map((c) => c.name);

describe('GET /clinics (TC-04, TC-05)', () => {
  test('lists the active clinics with their working hours, without login', async () => {
    const res = await api.get('/api/v1/clinics');
    expect(res.status).toBe(200);
    expect(res.body.clinics).toHaveLength(8);
    expect(res.body.clinics[0].workingHours).toContainEqual({
      dayOfWeek: 0,
      startTime: '08:00',
      endTime: '14:00',
    });
  });

  test('searches by part of the name and filters by working day', async () => {
    expect(await publicNames(`?search=${encodeURIComponent('قلب')}`)).toEqual(['عيادة القلب']);
    expect(await publicNames('?day=1')).toHaveLength(6); // Monday
    expect(await publicNames('?day=5')).toEqual([]); // Friday
    expect(await publicNames('?search=&day=')).toHaveLength(8);
    expect((await api.get('/api/v1/clinics?day=9')).status).toBe(400);
  });

  test('every day of the week shows only the clinics that work on it, Sunday (0) included', async () => {
    const all = (await api.get('/api/v1/clinics')).body.clinics;
    for (let day = 0; day <= 6; day += 1) {
      const open = all.filter((c) => c.workingHours.some((h) => h.dayOfWeek === day));
      expect(await publicNames(`?day=${day}`)).toEqual(open.map((c) => c.name));
    }
    expect(await publicNames('?day=0')).toHaveLength(6); // two clinics are closed on Sunday
  });

  test('text with SQL characters is only searched, never executed', async () => {
    expect(await publicNames(`?search=${encodeURIComponent("' OR 1=1 -- ")}`)).toEqual([]);
  });
});

describe('Clinic management (TC-13, TC-14)', () => {
  test('insert, read, update and delete a clinic', async () => {
    const created = await api.post('/api/v1/admin/clinics').set(staff).send(newClinic);
    expect(created.status).toBe(201);
    const { clinicId } = created.body.clinic;

    const read = await api.get(`/api/v1/clinics/${clinicId}`);
    expect(read.body.clinic).toMatchObject({ name: newClinic.name, isActive: true });
    expect(read.body.clinic.workingHours).toHaveLength(2);

    const updated = await api
      .put(`/api/v1/admin/clinics/${clinicId}`)
      .set(staff)
      .send({ ...newClinic, location: 'الطابق الثاني', workingHours: [newClinic.workingHours[0]] });
    expect(updated.status).toBe(200);
    expect(updated.body.clinic).toMatchObject({ location: 'الطابق الثاني' });
    expect(updated.body.clinic.workingHours).toHaveLength(1);

    expect((await api.delete(`/api/v1/admin/clinics/${clinicId}`).set(staff)).status).toBe(204);
    expect((await api.get(`/api/v1/clinics/${clinicId}`)).status).toBe(404);
  });

  test('409 for a name that exists, 400 for hours that end before they start', async () => {
    const duplicate = { ...newClinic, name: 'عيادة القلب' };
    const wrongHours = {
      ...newClinic,
      workingHours: [{ dayOfWeek: 0, startTime: '14:00', endTime: '08:00' }],
    };
    const first = await api.post('/api/v1/admin/clinics').set(staff).send(duplicate);
    const second = await api.post('/api/v1/admin/clinics').set(staff).send(wrongHours);
    expect(first.body.error.code).toBe('CLINIC_NAME_TAKEN');
    expect(second.status).toBe(400);
  });

  test('a deactivated clinic disappears from the public list and comes back', async () => {
    const setStatus = (isActive) =>
      api.patch('/api/v1/admin/clinics/5/status').set(staff).send({ isActive });

    expect((await setStatus(false)).body).toEqual({ clinicId: 5, isActive: false });
    expect(await publicNames()).not.toContain('عيادة القلب');
    const all = await api.get('/api/v1/admin/clinics').set(staff);
    expect(all.body.clinics.find((c) => c.clinicId === 5).isActive).toBe(false);

    await setStatus(true);
    expect(await publicNames()).toContain('عيادة القلب');
  });

  test('a patient gets 403 on every management endpoint (NFR-05)', async () => {
    const patient = bearer(await login(PATIENT));
    expect((await api.get('/api/v1/admin/clinics').set(patient)).status).toBe(403);
    expect((await api.post('/api/v1/admin/clinics').set(patient).send(newClinic)).status).toBe(403);
    expect((await api.delete('/api/v1/admin/clinics/1').set(patient)).status).toBe(403);
  });
});
