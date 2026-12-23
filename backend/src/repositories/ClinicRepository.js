// Repository for clinics and their working hours.
const { Op } = require('sequelize');
const { sequelize, Clinic, ClinicWorkingHour, AppointmentRequest } = require('../models');

const WITH_HOURS = {
  model: ClinicWorkingHour,
  as: 'workingHours',
  attributes: ['dayOfWeek', 'startTime', 'endTime'],
};

const toPlain = (row) => row && row.get({ plain: true });

class ClinicRepository {
  /** Active clinics, optionally filtered by part of the name and by working day (FR-05). */
  async findActive({ search, day } = {}) {
    const where = { isActive: true };
    if (search) where.name = { [Op.substring]: search };

    const clinics = await this.#findAll(where);
    if (day === undefined) return clinics;
    return clinics.filter((clinic) => clinic.workingHours.some((h) => h.dayOfWeek === day));
  }

  /** Active and inactive clinics, for the receptionist. */
  async findAll() {
    return this.#findAll({});
  }

  async findById(clinicId) {
    return toPlain(await Clinic.findByPk(clinicId, { include: WITH_HOURS }));
  }

  async findByName(name) {
    return toPlain(await Clinic.findOne({ where: { name } }));
  }

  /** The clinic and its hours are saved together or not at all. */
  async create({ workingHours, ...clinic }) {
    return sequelize.transaction(async (transaction) => {
      const { clinicId } = await Clinic.create(clinic, { transaction });
      await this.#replaceHours(clinicId, workingHours, transaction);
      return clinicId;
    });
  }

  async update(clinicId, { workingHours, ...clinic }) {
    await sequelize.transaction(async (transaction) => {
      await Clinic.update(clinic, { where: { clinicId }, transaction });
      await this.#replaceHours(clinicId, workingHours, transaction);
    });
  }

  async setActive(clinicId, isActive) {
    await Clinic.update({ isActive }, { where: { clinicId } });
  }

  async hasRequests(clinicId) {
    return (await AppointmentRequest.count({ where: { clinicId } })) > 0;
  }

  /** The working hours are removed by ON DELETE CASCADE. */
  async remove(clinicId) {
    await Clinic.destroy({ where: { clinicId } });
  }

  async #findAll(where) {
    const rows = await Clinic.findAll({
      where,
      include: WITH_HOURS,
      order: [
        ['clinicId', 'ASC'],
        [{ model: ClinicWorkingHour, as: 'workingHours' }, 'dayOfWeek', 'ASC'],
      ],
    });
    return rows.map(toPlain);
  }

  async #replaceHours(clinicId, workingHours, transaction) {
    await ClinicWorkingHour.destroy({ where: { clinicId }, transaction });
    await ClinicWorkingHour.bulkCreate(
      workingHours.map((hours) => ({ ...hours, clinicId })),
      { transaction },
    );
  }
}

module.exports = ClinicRepository;
