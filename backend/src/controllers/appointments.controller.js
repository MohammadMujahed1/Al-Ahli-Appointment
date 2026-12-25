// Appointment request endpoints for patients and for the receptionist
const { matchedData } = require('express-validator');
const toAppointmentDto = require('../dtos/appointment.dto');

class AppointmentsController {
  constructor({
    appointmentService,
    appointmentQueryService,
    confirmAction,
    rejectAction,
    cancelAction,
  }) {
    this.appointmentService = appointmentService;
    this.queries = appointmentQueryService;
    this.confirm = this.#handle(confirmAction, { withPatient: true });
    this.reject = this.#handle(rejectAction, { withPatient: true });
    this.cancel = this.#handle(cancelAction);
  }

  // POST /appointments
  submit = async (req, res) => {
    const created = await this.appointmentService.submit(req.user.userId, matchedData(req));
    res.status(201).location(`/api/v1/appointments/${created.requestNumber}`).json(created);
  };

  // GET /appointments/mine
  listMine = async (req, res) => {
    res.json({ requests: await this.queries.listMine(req.user.userId) });
  };

  // GET /appointments/:requestNumber
  track = async (req, res) => {
    res.json({ request: await this.queries.track(matchedData(req).requestNumber, req.user) });
  };

  // GET /admin/appointments?status=&clinicId=&date=&q=&page=
  listAll = async (req, res) => {
    const { q, ...filters } = matchedData(req);
    res.json(await this.queries.listAll({ ...filters, search: q }));
  };

  // PATCH .../confirm, .../reject and .../cancel run the same template method,
  // so one handler is enough for the three of them.
  #handle(action, dtoOptions) {
    return async (req, res) => {
      const { requestNumber, ...input } = matchedData(req);
      const request = await action.execute(requestNumber, req.user, input);
      res.json({ request: toAppointmentDto(request, dtoOptions) });
    };
  }
}

module.exports = AppointmentsController;
