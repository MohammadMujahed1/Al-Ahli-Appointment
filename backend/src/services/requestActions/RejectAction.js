// US-12: the receptionist rejects a Pending request and must write a reason (BR-09)
const HttpError = require('../../utils/httpError');
const RequestAction = require('./RequestAction');

class RejectAction extends RequestAction {
  checkInput(_request, { reason }) {
    if (!reason || reason.trim() === '') {
      throw new HttpError(400, 'VALIDATION_ERROR', 'A rejection reason is required', [
        { field: 'reason', message: 'A rejection reason is required' },
      ]);
    }
  }

  buildChanges(user, { reason }) {
    return {
      status: 'REJECTED',
      rejectionReason: reason.trim(),
      reviewedBy: user.userId,
      reviewedAt: new Date(),
    };
  }
}

module.exports = RejectAction;
