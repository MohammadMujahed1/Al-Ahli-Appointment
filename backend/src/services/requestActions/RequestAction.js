// DESIGN PATTERN: Template Method (behavioral)
//
// Problem:  confirming, rejecting and cancelling a request need the same steps in the same
//           order: find it -> check its status -> check the input -> save. Three copies of this
//           code could easily forget a step, for example the status check of BR-08.
// Solution: execute() is the template method: it fixes the order once. Each subclass
//           (ConfirmAction, RejectAction, CancelAction) only fills in the steps that differ.
const HttpError = require('../../utils/httpError');

class RequestAction {
  constructor({ appointmentRepository }) {
    if (new.target === RequestAction) {
      throw new TypeError('RequestAction is abstract: use one of its subclasses');
    }
    // JavaScript has no "final" keyword, so the order of the steps is protected here.
    if (this.execute !== RequestAction.prototype.execute) {
      throw new TypeError('execute() is the template method and must not be overridden');
    }
    this.appointments = appointmentRepository;
  }

  /** The template method: the same four steps, in the same order, for every action. */
  async execute(requestNumber, user, input = {}) {
    const request = await this.findRequest(requestNumber, user);
    this.checkStatus(request);
    this.checkInput(request, input);
    await this.save(request, this.buildChanges(user, input));
    return this.appointments.findByNumber(requestNumber);
  }

  // ----- Steps shared by all actions -----

  async findRequest(requestNumber, user) {
    const request = await this.appointments.findByNumber(requestNumber);
    if (!request || !this.canAccess(request, user)) {
      throw new HttpError(404, 'NOT_FOUND', 'Request not found');
    }
    return request;
  }

  checkStatus(request) {
    if (!this.allowedStatuses().includes(request.status)) {
      throw this.statusError(request.status);
    }
  }

  async save(request, changes) {
    // The status is checked again inside the UPDATE, in case someone else changed it meanwhile.
    const saved = await this.appointments.updateIfStatus(
      request.requestId,
      this.allowedStatuses(),
      changes,
    );
    if (!saved) throw this.statusError('changed');
  }

  statusError(status) {
    return new HttpError(
      409,
      'INVALID_STATUS',
      `This request can no longer be changed (${status})`,
    );
  }

  // ----- Hooks: a default that a subclass may override -----

  allowedStatuses() {
    return ['PENDING']; // BR-08
  }

  canAccess(_request, _user) {
    return true; // the receptionist may open every request
  }

  checkInput(_request, _input) {}

  // ----- Abstract step: every subclass must write it -----

  buildChanges(_user, _input) {
    throw new Error(`${this.constructor.name} must implement buildChanges()`);
  }
}

module.exports = RequestAction;
