// An in-memory stand-in for AppointmentRepository. Services accept it because they depend on
// the methods, not on MySQL (Dependency Inversion), so unit tests need no database.
class FakeAppointmentRepository {
  constructor(requests = []) {
    this.requests = requests;
  }

  async findByNumber(requestNumber) {
    return this.requests.find((r) => r.requestNumber === requestNumber) ?? null;
  }

  async findByPatient(patientId) {
    return this.requests.filter((r) => r.patientId === patientId).reverse();
  }

  async updateIfStatus(requestId, expectedStatuses, changes) {
    const request = this.requests.find((r) => r.requestId === requestId);
    if (!expectedStatuses.includes(request.status)) return false;
    Object.assign(request, changes);
    return true;
  }

  async runForPatient(_patientId, work) {
    return work(null);
  }

  async hasActiveRequest({ patientId, clinicId, preferredDate }) {
    return this.requests.some(
      (r) =>
        r.patientId === patientId &&
        r.clinicId === clinicId &&
        r.preferredDate === preferredDate &&
        ['PENDING', 'CONFIRMED'].includes(r.status),
    );
  }

  async countPending(patientId) {
    return this.requests.filter((r) => r.patientId === patientId && r.status === 'PENDING').length;
  }

  async create(data) {
    const requestId = this.requests.length + 1;
    const request = {
      ...data,
      requestId,
      requestNumber: `AH-2026-${String(requestId).padStart(5, '0')}`,
      status: 'PENDING',
    };
    this.requests.push(request);
    return request;
  }
}

/** One Pending request for Sunday 27 December 2026. The clinic works that day 08:00 to 14:00. */
function sampleRequest(overrides = {}) {
  return {
    requestId: 1,
    requestNumber: 'AH-2026-00001',
    patientId: 7,
    clinicId: 1,
    preferredDate: '2026-12-27',
    status: 'PENDING',
    clinic: {
      clinicId: 1,
      name: 'Internal Medicine',
      location: 'Ground floor',
      workingHours: [{ dayOfWeek: 0, startTime: '08:00:00', endTime: '14:00:00' }],
    },
    patient: { userId: 7, fullName: 'Test Patient', phone: '0599000001' },
    ...overrides,
  };
}

module.exports = { FakeAppointmentRepository, sampleRequest };
