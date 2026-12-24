// US-08 and US-09: GET /appointments/:requestNumber and PATCH .../cancel
import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cancelRequest, getRequest } from '../../api/appointments';
import Dialog from '../../components/Dialog';
import FormError from '../../components/FormError';
import PageState from '../../components/PageState';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import useApi from '../../hooks/useApi';
import { formatDate, formatTime, todayInHebron } from '../../utils/format';

export default function RequestDetailsPage() {
  const { requestNumber } = useParams();
  const load = useCallback(() => getRequest(requestNumber), [requestNumber]);
  const { data: request, loading, error, reload } = useApi(load);
  const [asking, setAsking] = useState(false);

  // An unknown number, a wrongly typed number and another patient's number look the same.
  const status = error?.response?.status;
  if (status === 404 || status === 400) {
    return (
      <section className="container narrow">
        <h1>لم نجد هذا الطلب</h1>
        <p>
          لا يوجد في حسابك طلب بالرقم <bdi>{requestNumber}</bdi>. تأكد من الرقم وأعد المحاولة.
        </p>
        <Link className="button" to="/my-requests">
          عرض طلباتي
        </Link>
      </section>
    );
  }
  if (!request) {
    return (
      <div className="container">
        <PageState loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  const canCancel =
    ['PENDING', 'CONFIRMED'].includes(request.status) && request.preferredDate > todayInHebron();

  return (
    <section className="container narrow">
      <Link to="/my-requests">كل طلباتي</Link>
      <h1>{request.clinic.name}</h1>
      <StatusBadge status={request.status} />

      {request.status === 'CONFIRMED' && (
        <div className="receipt">
          <span>موعدك</span>
          <strong>{formatTime(request.appointmentTime)}</strong>
          <span>{formatDate(request.preferredDate)}</span>
          {request.staffNote && <span>{request.staffNote}</span>}
        </div>
      )}
      {request.status === 'REJECTED' && (
        <div className="receipt receipt-rejected">
          <span>سبب الرفض</span>
          <strong>{request.rejectionReason}</strong>
          <span>يمكنك إرسال طلب جديد بتاريخ آخر أو لعيادة أخرى.</span>
        </div>
      )}

      <dl className="details">
        <dt>رقم الطلب</dt>
        <dd>
          <bdi>{request.requestNumber}</bdi>
        </dd>
        <dt>التاريخ المفضل</dt>
        <dd>{formatDate(request.preferredDate)}</dd>
        <dt>المكان</dt>
        <dd>{request.clinic.location}</dd>
        {request.notes && (
          <>
            <dt>ملاحظاتك</dt>
            <dd>{request.notes}</dd>
          </>
        )}
      </dl>

      {canCancel && (
        <button type="button" className="button button-danger" onClick={() => setAsking(true)}>
          إلغاء الطلب
        </button>
      )}
      {asking && (
        <CancelDialog
          requestNumber={requestNumber}
          onClose={() => setAsking(false)}
          onCancelled={() => {
            setAsking(false);
            reload();
          }}
        />
      )}
    </section>
  );
}

function CancelDialog({ requestNumber, onClose, onCancelled }) {
  const showToast = useToast();
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const onConfirm = async () => {
    setSending(true);
    try {
      await cancelRequest(requestNumber);
      showToast('أُلغي الطلب');
      onCancelled();
    } catch (err) {
      setError(err);
      setSending(false);
    }
  };

  return (
    <Dialog title="إلغاء الطلب؟" onClose={onClose}>
      <p>لا يمكن التراجع عن الإلغاء، لكن يمكنك إرسال طلب جديد.</p>
      <FormError error={error} />
      <div className="dialog-actions">
        <button
          type="button"
          className="button button-danger"
          onClick={onConfirm}
          disabled={sending}
        >
          {sending ? 'جارٍ الإلغاء…' : 'إلغاء الطلب'}
        </button>
        <button type="button" className="button button-secondary" onClick={onClose}>
          رجوع
        </button>
      </div>
    </Dialog>
  );
}
