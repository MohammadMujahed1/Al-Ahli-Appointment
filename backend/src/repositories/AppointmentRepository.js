// Repository for appointment requests.
const { Op, literal } = require('sequelize');
const { sequelize, AppointmentRequest, Clinic, ClinicWorkingHour, User } = require('../models');

const ACTIVE = ['PENDING', 'CONFIRMED'];

const WITH_CLINIC = {
  model: Clinic,
  as: 'clinic',
  attributes: ['clinicId', 'name', 'location'],
};
const WITH_CLINIC_HOURS = {
  ...WITH_CLINIC,
  include: {
    model: ClinicWorkingHour,
    as: 'workingHours',
    attributes: ['dayOfWeek', 'startTime', 'endTime'],
  },
};
const WITH_PATIENT = {
  model: User,
  as: 'patient',
  attributes: ['userId', 'fullName', 'phone'],
};

const toPlain = (row) => row && row.get({ plain: true });

class AppointmentRepository {
  /**
   * Runs work(transaction) while the patient's row is locked. Two requests sent at the same
   * moment by one patient are therefore checked one after the other (BR-07).
   */
  async runForPatient(patientId, work) {
    return sequelize.transaction(async (transaction) => {
      await User.findByPk(patientId, { transaction, lock: transaction.LOCK.UPDATE });
      return work(transaction);
    });
  }

  async hasActiveRequest({ patientId, clinicId, preferredDate }, transaction) {
    const count = await AppointmentRequest.count({
      where: { patientId, clinicId, preferredDate, status: ACTIVE },
      transaction,
    });
    return count > 0;
  }

  async countPending(patientId, transaction) {
    return AppointmentRequest.count({ where: { patientId, status: 'PENDING' }, transaction });
  }

  /** Inserts the request, then builds its number from the generated id: AH-2026-00042 (BR-04). */
  async create({ patientId, clinicId, preferredDate, notes }, transaction) {
    const request = await AppointmentRequest.create(
      { patientId, clinicId, preferredDate, notes },
      { transaction },
    );
    const year = request.createdAt.getUTCFullYear();
    const requestNumber = `AH-${year}-${String(request.requestId).padStart(5, '0')}`;
    await request.update({ requestNumber }, { transaction });
    return toPlain(request);
  }

  async findByPatient(patientId) {
    const rows = await AppointmentRequest.findAll({
      where: { patientId },
      include: WITH_CLINIC,
      order: [['requestId', 'DESC']], // newest first
    });
    return rows.map(toPlain);
  }

  async findByNumber(requestNumber) {
    return toPlain(
      await AppointmentRequest.findOne({
        where: { requestNumber },
        include: [WITH_CLINIC_HOURS, WITH_PATIENT],
      }),
    );
  }

  /** One page for the receptionist: Pending first, then oldest first (FR-10, NFR-02). */
  async findPage({ status, clinicId, date, search, page, pageSize }) {
    const where = {};
    if (status) where.status = status;
    if (clinicId) where.clinicId = clinicId;
    if (date) where.preferredDate = date;
    if (search) where[Op.or] = [{ requestNumber: search }, { '$patient.phone$': search }];

    const { rows, count } = await AppointmentRequest.findAndCountAll({
      where,
      include: [WITH_CLINIC, WITH_PATIENT],
      order: [
        [literal("`AppointmentRequest`.`status` = 'PENDING'"), 'DESC'],
        ['requestId', 'ASC'],
      ],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
    return { total: count, requests: rows.map(toPlain) };
  }

  /**
   * Changes a request only if its status is still one of expectedStatuses.
   * Returns false when another user changed it first.
   */
  async updateIfStatus(requestId, expectedStatuses, changes) {
    const [updatedRows] = await AppointmentRequest.update(changes, {
      where: { requestId, status: expectedStatuses },
    });
    return updatedRows === 1;
  }
}

module.exports = AppointmentRepository;
