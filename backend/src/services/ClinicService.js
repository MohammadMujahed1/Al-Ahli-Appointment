// US-04, US-05 (public list) and US-13, US-14 (receptionist manages clinics)
const HttpError = require('../utils/httpError');
const toClinicDto = require('../dtos/clinic.dto');

const notFound = () => new HttpError(404, 'NOT_FOUND', 'Clinic not found');

class ClinicService {
  constructor({ clinicRepository }) {
    this.clinics = clinicRepository;
  }

  async listActive(filters) {
    return (await this.clinics.findActive(filters)).map(toClinicDto);
  }

  async getActive(clinicId) {
    const clinic = await this.#find(clinicId);
    if (!clinic.isActive) throw notFound();
    return toClinicDto(clinic);
  }

  async listAll() {
    return (await this.clinics.findAll()).map(toClinicDto);
  }

  async create(clinic) {
    await this.#checkNameIsFree(clinic.name);
    const clinicId = await this.clinics.create(clinic);
    return toClinicDto(await this.#find(clinicId));
  }

  async update(clinicId, clinic) {
    await this.#find(clinicId);
    await this.#checkNameIsFree(clinic.name, clinicId);
    await this.clinics.update(clinicId, clinic);
    return toClinicDto(await this.#find(clinicId));
  }

  async setActive(clinicId, isActive) {
    await this.#find(clinicId);
    await this.clinics.setActive(clinicId, isActive);
    return { clinicId, isActive };
  }

  /** BR-11: a clinic that already has requests can only be deactivated. */
  async remove(clinicId) {
    await this.#find(clinicId);
    if (await this.clinics.hasRequests(clinicId)) {
      throw new HttpError(409, 'CLINIC_HAS_REQUESTS', 'Deactivate this clinic instead');
    }
    await this.clinics.remove(clinicId);
  }

  async #find(clinicId) {
    const clinic = await this.clinics.findById(clinicId);
    if (!clinic) throw notFound();
    return clinic;
  }

  async #checkNameIsFree(name, ownId) {
    const existing = await this.clinics.findByName(name);
    if (existing && existing.clinicId !== ownId) {
      throw new HttpError(409, 'CLINIC_NAME_TAKEN', 'Another clinic already has this name');
    }
  }
}

module.exports = ClinicService;
