// US-06: a patient submits an appointment request (BR-04 to BR-07).
const HttpError = require('../utils/httpError');
const { todayInHebron, addDays, dayOfWeek } = require('../utils/dates');

const MAX_DAYS_AHEAD = 30;
const MAX_PENDING = 3;

class AppointmentService {
  constructor({ appointmentRepository, clinicRepository, today = todayInHebron }) {
    this.appointments = appointmentRepository;
    this.clinics = clinicRepository;
    this.today = today; // unit tests pass a fixed date here
  }

  async submit(patientId, { clinicId, preferredDate, notes }) {
    const clinic = await this.clinics.findById(clinicId);
    if (!clinic) throw new HttpError(404, 'NOT_FOUND', 'Clinic not found');
    if (!clinic.isActive) {
      throw new HttpError(409, 'CLINIC_INACTIVE', 'This clinic does not accept requests now'); // BR-06
    }
    this.#checkDate(clinic, preferredDate);

    // Counting and inserting happen in one transaction, so a double click cannot pass BR-07.
    return this.appointments.runForPatient(patientId, async (transaction) => {
      await this.#checkLimits({ patientId, clinicId, preferredDate }, transaction);
      const request = await this.appointments.create(
        { patientId, clinicId, preferredDate, notes: notes || null },
        transaction,
      );
      return {
        requestNumber: request.requestNumber,
        status: request.status,
        clinicId,
        preferredDate,
      };
    });
  }

  // BR-05: between tomorrow and 30 days ahead, on a working day of the clinic
  #checkDate(clinic, preferredDate) {
    const first = addDays(this.today(), 1);
    const last = addDays(this.today(), MAX_DAYS_AHEAD);
    if (preferredDate < first || preferredDate > last) {
      throw new HttpError(409, 'DATE_OUT_OF_RANGE', `Choose a date from ${first} to ${last}`);
    }
    if (!clinic.workingHours.some((h) => h.dayOfWeek === dayOfWeek(preferredDate))) {
      throw new HttpError(409, 'CLINIC_CLOSED_ON_DAY', 'The clinic does not work on this day');
    }
  }

  // BR-07: no second active request for the same clinic and date, at most 3 Pending requests
  async #checkLimits({ patientId, clinicId, preferredDate }, transaction) {
    const slot = { patientId, clinicId, preferredDate };
    if (await this.appointments.hasActiveRequest(slot, transaction)) {
      throw new HttpError(409, 'DUPLICATE_REQUEST', 'You already have a request for this date');
    }
    if ((await this.appointments.countPending(patientId, transaction)) >= MAX_PENDING) {
      throw new HttpError(409, 'PENDING_LIMIT', `You already have ${MAX_PENDING} pending requests`);
    }
  }
}

module.exports = AppointmentService;
