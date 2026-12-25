const ClinicService = require('../../src/services/ClinicService');
const findWorkingHoursError = require('../../src/utils/workingHours');

const hours = [{ dayOfWeek: 0, startTime: '08:00:00', endTime: '14:00:00' }];

class FakeClinicRepository {
  constructor() {
    this.clinics = [
      { clinicId: 1, name: 'Cardiology', location: 'Floor 1', isActive: true, workingHours: hours },
      {
        clinicId: 2,
        name: 'Pediatrics',
        location: 'Floor 2',
        isActive: false,
        workingHours: hours,
      },
    ];
    this.clinicsWithRequests = [1];
  }
  findById = async (id) => this.clinics.find((c) => c.clinicId === id) ?? null;
  findByName = async (name) => this.clinics.find((c) => c.name === name) ?? null;
  findAll = async () => this.clinics;
  hasRequests = async (id) => this.clinicsWithRequests.includes(id);
  create = async (clinic) => {
    this.clinics.push({ ...clinic, clinicId: 3, isActive: true });
    return 3;
  };
  update = async (id, changes) => Object.assign(await this.findById(id), changes);
  setActive = async (id, isActive) => Object.assign(await this.findById(id), { isActive });
  remove = async (id) => {
    this.clinics = this.clinics.filter((c) => c.clinicId !== id);
  };
}

const createService = () => new ClinicService({ clinicRepository: new FakeClinicRepository() });

describe('ClinicService (US-13, US-14)', () => {
  test('creates a clinic and returns it with short times', async () => {
    const clinic = await createService().create({
      name: 'ENT',
      location: 'x',
      workingHours: hours,
    });
    expect(clinic.workingHours).toEqual([{ dayOfWeek: 0, startTime: '08:00', endTime: '14:00' }]);
  });

  test('refuses a name that another clinic uses, but a clinic may keep its own name', async () => {
    const service = createService();
    const clinic = { name: 'Cardiology', location: 'Floor 3', workingHours: hours };
    await expect(service.create(clinic)).rejects.toMatchObject({ code: 'CLINIC_NAME_TAKEN' });
    await expect(service.update(2, clinic)).rejects.toMatchObject({ code: 'CLINIC_NAME_TAKEN' });
    await expect(service.update(1, clinic)).resolves.toMatchObject({ location: 'Floor 3' });
  });

  test('visitors cannot open an inactive clinic until it is activated again', async () => {
    const service = createService();
    await expect(service.getActive(2)).rejects.toMatchObject({ status: 404 });
    await service.setActive(2, true);
    await expect(service.getActive(2)).resolves.toMatchObject({ name: 'Pediatrics' });
  });

  test('a clinic with requests cannot be deleted (BR-11)', async () => {
    const service = createService();
    await expect(service.remove(1)).rejects.toMatchObject({ code: 'CLINIC_HAS_REQUESTS' });
    await service.remove(2);
    expect((await service.listAll()).map((c) => c.clinicId)).toEqual([1]);
  });
});

describe('working hours rule', () => {
  const day = (overrides) => ({ dayOfWeek: 0, startTime: '08:00', endTime: '14:00', ...overrides });

  test('accepts valid rows', () => {
    expect(findWorkingHoursError([day(), day({ dayOfWeek: 6 })])).toBeNull();
  });

  test.each([
    ['no days', []],
    ['not a list', undefined],
    ['end before start', [day({ endTime: '07:00' })]],
    ['the same day twice', [day(), day()]],
    ['an unknown day', [day({ dayOfWeek: 7 })]],
    ['a wrong time', [day({ startTime: '8am' })]],
  ])('refuses %s', (_name, rows) => {
    expect(findWorkingHoursError(rows)).toEqual(expect.any(String));
  });
});
