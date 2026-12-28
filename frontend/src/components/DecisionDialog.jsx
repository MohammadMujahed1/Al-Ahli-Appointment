// US-11 and US-12: the receptionist confirms a request with a time, or rejects it with a reason.
import { useState } from 'react';
import { confirmRequest, rejectRequest } from '../api/appointments';
import { useToast } from '../context/ToastContext';
import { dayOfWeek, formatDate, formatTime } from '../utils/format';
import { validateDecision } from '../utils/validation';
import Dialog from './Dialog';
import Field from './Field';
import FormError from './FormError';

export default function DecisionDialog({ request, workingHours, onClose, onDecided }) {
  const showToast = useToast();
  const hours = workingHours.find((h) => h.dayOfWeek === dayOfWeek(request.preferredDate));

  const [decision, setDecision] = useState('confirm'); // or 'reject'
  const [appointmentTime, setAppointmentTime] = useState(hours?.startTime ?? '');
  const [staffNote, setStaffNote] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({}); // empty fields
  const [error, setError] = useState(null); // the answer of the server
  const [sending, setSending] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validateDecision({ decision, appointmentTime, reason });
    setErrors(found);
    setError(null);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    try {
      if (decision === 'confirm') {
        await confirmRequest(request.requestNumber, { appointmentTime, staffNote });
        showToast('أُكّد الطلب');
      } else {
        await rejectRequest(request.requestNumber, reason);
        showToast('رُفض الطلب');
      }
      onDecided();
    } catch (err) {
      setError(err);
      setSending(false);
    }
  };

  return (
    <Dialog title={`طلب ${request.patient.fullName}`} onClose={onClose}>
      <p>
        {request.clinic.name}، {formatDate(request.preferredDate)}
      </p>
      {request.notes && <p className="muted">ملاحظات المريض: {request.notes}</p>}

      <form className="form" onSubmit={onSubmit} noValidate>
        <div className="choice" role="group" aria-label="القرار">
          <button
            type="button"
            aria-pressed={decision === 'confirm'}
            onClick={() => setDecision('confirm')}
          >
            تأكيد بوقت
          </button>
          <button
            type="button"
            aria-pressed={decision === 'reject'}
            onClick={() => setDecision('reject')}
          >
            رفض بسبب
          </button>
        </div>

        {decision === 'confirm' ? (
          <>
            <Field
              label="وقت الموعد"
              type="time"
              required
              value={appointmentTime}
              error={errors.appointmentTime}
              hint={
                hours
                  ? `ساعات العمل من ${formatTime(hours.startTime)} إلى ${formatTime(hours.endTime)}`
                  : 'العيادة لا تعمل في هذا اليوم'
              }
              onChange={(event) => setAppointmentTime(event.target.value)}
            />
            <Field
              label="ملاحظة للمريض (اختياري)"
              maxLength={300}
              value={staffNote}
              onChange={(event) => setStaffNote(event.target.value)}
            />
          </>
        ) : (
          <Field
            as="textarea"
            label="سبب الرفض"
            hint="يظهر هذا السبب للمريض"
            required
            rows={3}
            maxLength={300}
            value={reason}
            error={errors.reason}
            onChange={(event) => setReason(event.target.value)}
          />
        )}

        <FormError error={error} />
        <div className="dialog-actions">
          <button
            type="submit"
            className={decision === 'confirm' ? 'button' : 'button button-danger'}
            disabled={sending}
          >
            {decision === 'confirm' ? 'تأكيد الطلب' : 'رفض الطلب'}
          </button>
          <button type="button" className="button button-secondary" onClick={onClose}>
            رجوع
          </button>
        </div>
      </form>
    </Dialog>
  );
}
