// US-11: the receptionist confirms a Pending request with a time inside the clinic's hours (BR-09)
const HttpError = require('../../utils/httpError');
const { dayOfWeek } = require('../../utils/dates');
const RequestAction = require('./RequestAction');

class ConfirmAction extends RequestAction {
  checkInput(request, { appointmentTime }) {
    const day = dayOfWeek(request.preferredDate);
    const hours = request.clinic.workingHours.find((h) => h.dayOfWeek === day);
    if (!hours) {
      throw new HttpError(409, 'CLINIC_CLOSED_ON_DAY', 'The clinic does not work on this day');
    }

    // 'HH:MM' texts compare correctly: '09:30' < '14:00'
    const start = hours.startTime.slice(0, 5);
    const end = hours.endTime.slice(0, 5);
    if (appointmentTime < start || appointmentTime >= end) {
      throw new HttpError(409, 'TIME_OUTSIDE_HOURS', `The clinic works from ${start} to ${end}`);
    }
  }

  buildChanges(user, { appointmentTime, staffNote }) {
    return {
      status: 'CONFIRMED',
      appointmentTime,
      staffNote: staffNote || null,
      reviewedBy: user.userId,
      reviewedAt: new Date(),
    };
  }
}

module.exports = ConfirmAction;
