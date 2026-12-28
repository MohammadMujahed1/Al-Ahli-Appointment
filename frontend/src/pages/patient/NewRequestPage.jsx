// US-06: GET /clinics/:clinicId, then POST /appointments
import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { submitRequest } from '../../api/appointments';
import { getClinic } from '../../api/clinics';
import DatePicker from '../../components/DatePicker';
import Field from '../../components/Field';
import FormError from '../../components/FormError';
import PageState from '../../components/PageState';
import useApi from '../../hooks/useApi';
import { formatDate } from '../../utils/format';

export default function NewRequestPage() {
  const { clinicId } = useParams();
  const load = useCallback(() => getClinic(clinicId), [clinicId]);
  const { data: clinic, loading, error, reload } = useApi(load);

  const [preferredDate, setPreferredDate] = useState(null);
  const [dateError, setDateError] = useState(null);
  const [notes, setNotes] = useState('');
  const [serverError, setServerError] = useState(null);
  const [sending, setSending] = useState(false);
  const [created, setCreated] = useState(null);

  const onSubmit = async (event) => {
    event.preventDefault();
    setServerError(null);
    if (!preferredDate) {
      setDateError('لم تختر يوماً بعد. اختر يوماً من التقويم.');
      return;
    }

    setSending(true);
    try {
      setCreated(await submitRequest({ clinicId: Number(clinicId), preferredDate, notes }));
    } catch (err) {
      setServerError(err);
    } finally {
      setSending(false);
    }
  };

  if (!clinic) {
    return (
      <div className="container">
        <PageState loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  if (created) {
    return (
      <section className="container narrow">
        <h1>أُرسل طلبك</h1>
        <div className="receipt" role="status">
          <span>رقم الطلب</span>
          <strong dir="ltr">{created.requestNumber}</strong>
          <span>
            {clinic.name}، {formatDate(created.preferredDate)}
          </span>
        </div>
        <p>الطلب الآن قيد المراجعة. عندما يؤكده موظف الاستقبال يظهر وقت الموعد في صفحة طلباتي.</p>
        <Link className="button" to="/my-requests">
          عرض طلباتي
        </Link>
      </section>
    );
  }

  return (
    <section className="container narrow">
      <h1>طلب موعد في {clinic.name}</h1>
      <p className="muted">{clinic.location}</p>
      <form className="form" onSubmit={onSubmit}>
        <DatePicker
          workingHours={clinic.workingHours}
          value={preferredDate}
          error={dateError}
          onChange={(date) => {
            setPreferredDate(date);
            setDateError(null);
          }}
        />
        <Field
          as="textarea"
          label="ملاحظات (اختياري)"
          hint="مثال: مراجعة بعد تخطيط القلب"
          rows={3}
          maxLength={300}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        <FormError error={serverError} />
        <button type="submit" className="button" disabled={sending}>
          {sending ? 'جارٍ إرسال الطلب…' : 'إرسال الطلب'}
        </button>
      </form>
    </section>
  );
}
