// US-07: GET /appointments/mine, and a search box to open a request by its number (US-08)
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyRequests } from '../../api/appointments';
import PageState from '../../components/PageState';
import StatusBadge from '../../components/StatusBadge';
import useApi from '../../hooks/useApi';
import { formatDate, formatTime } from '../../utils/format';

export default function MyRequestsPage() {
  const { data: requests, loading, error, reload } = useApi(getMyRequests);
  const [number, setNumber] = useState('');
  const navigate = useNavigate();

  const onSearch = (event) => {
    event.preventDefault();
    navigate(`/requests/${encodeURIComponent(number.trim().toUpperCase())}`);
  };

  return (
    <section className="container">
      <div className="page-head">
        <h1>طلباتي</h1>
        <form className="number-search" onSubmit={onSearch} role="search">
          <label htmlFor="number">رقم الطلب</label>
          <input
            id="number"
            dir="ltr"
            required
            placeholder="AH-2026-00042"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
          />
          <button type="submit" className="button button-secondary">
            بحث
          </button>
        </form>
      </div>

      <PageState loading={loading} error={error} onRetry={reload} />

      {requests?.length === 0 && (
        <div className="page-state">
          <p>لم ترسل أي طلب بعد.</p>
          <Link className="button" to="/">
            اختر عيادة
          </Link>
        </div>
      )}

      <ul className="request-list">
        {requests?.map((request) => (
          <li key={request.requestNumber}>
            <Link to={`/requests/${request.requestNumber}`}>
              <span className="request-main">
                <strong>{request.clinic.name}</strong>
                <span>{formatDate(request.preferredDate)}</span>
                {request.status === 'CONFIRMED' && (
                  <span className="request-time">الساعة {formatTime(request.appointmentTime)}</span>
                )}
              </span>
              <span className="muted" dir="ltr">
                {request.requestNumber}
              </span>
              <StatusBadge status={request.status} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
