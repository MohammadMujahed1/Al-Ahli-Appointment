// US-09: a patient cancels their own Pending or Confirmed request, at the latest one day before (BR-10)
const HttpError = require('../../utils/httpError');
const { todayInHebron } = require('../../utils/dates');
const RequestAction = require('./RequestAction');

class CancelAction extends RequestAction {
  constructor({ appointmentRepository, today = todayInHebron }) {
    super({ appointmentRepository });
    this.today = today; // unit tests pass a fixed date here
  }

  allowedStatuses() {
    return ['PENDING', 'CONFIRMED'];
  }

  canAccess(request, user) {
    return request.patientId === user.userId; // another patient gets 404, not 403 (NFR-05)
  }

  checkInput(request) {
    if (request.preferredDate <= this.today()) {
      throw new HttpError(409, 'TOO_LATE_TO_CANCEL', 'Cancel at least one day before the date');
    }
  }

  buildChanges() {
    return { status: 'CANCELLED', cancelledAt: new Date() };
  }
}

module.exports = CancelAction;
