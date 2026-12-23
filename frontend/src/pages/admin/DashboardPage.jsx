// US-10: GET /admin/appointments with filters. US-11 and US-12 open the DecisionDialog.
import { useCallback, useState } from 'react';
import { getRequestsPage } from '../../api/appointments';
import { getAllClinics } from '../../api/clinics';
import DecisionDialog from '../../components/DecisionDialog';
import PageState from '../../components/PageState';
import StatusBadge from '../../components/StatusBadge';
import useApi from '../../hooks/useApi';
import useDebounce from '../../hooks/useDebounce';
import { STATUS_LABELS, formatDate, formatTime } from '../../utils/format';

const NO_FILTERS = { status: '', clinicId: '', date: '', q: '' };

export default function DashboardPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null); // the request in the dialog

  const appliedFilters = useDebounce(filters);
  const load = useCallback(() => {
    // Send only the filters that have a value.
    const used = Object.entries(appliedFilters).filter(([, value]) => value !== '');
    return getRequestsPage({ ...Object.fromEntries(used), page });
  }, [appliedFilters, page]);
  const { data, loading, error, reload } = useApi(load);
  const { data: clinics } = useApi(getAllClinics);

  const onFilter = (event) => {
    setFilters({ ...filters, [event.target.name]: event.target.value });
    setPage(1);
  };

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <section className="container">
      <h1>طلبات المواعيد</h1>

      <div className="filters">
        <label>
          الحالة
          <select name="status" value={filters.status} onChange={onFilter}>
            <option value="">كل الحالات</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          العيادة
          <select name="clinicId" value={filters.clinicId} onChange={onFilter}>
            <option value="">كل العيادات</option>
            {clinics?.map((clinic) => (
              <option key={clinic.clinicId} value={clinic.clinicId}>
                {clinic.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          التاريخ
          <input type="date" name="date" value={filters.date} onChange={onFilter} />
        </label>
        <label>
          رقم الطلب أو الجوال
          <input type="search" name="q" maxLength={20} value={filters.q} onChange={onFilter} />
        </label>
      </div>

      <PageState loading={loading} error={error} onRetry={reload} />
      {data?.requests.length === 0 && <p className="page-state">لا توجد طلبات بهذه الشروط.</p>}

      {data?.requests.length > 0 && (
        <>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>المريض</th>
                  <th>العيادة</th>
                  <th>التاريخ المفضل</th>
                  <th>الحالة</th>
                  <th>
                    <span className="visually-hidden">إجراء</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.requests.map((request) => (
                  <tr key={request.requestNumber}>
                    <td>
                      <strong>{request.patient.fullName}</strong>
                      <br />
                      <bdi className="muted">{request.patient.phone}</bdi>
                    </td>
                    <td>
                      {request.clinic.name}
                      <br />
                      <bdi className="muted">{request.requestNumber}</bdi>
                    </td>
                    <td>
                      {formatDate(request.preferredDate)}
                      {request.appointmentTime && (
                        <>
                          <br />
                          <span className="muted">
                            الساعة {formatTime(request.appointmentTime)}
                          </span>
                        </>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={request.status} />
                    </td>
                    <td>
                      {request.status === 'PENDING' && (
                        <button
                          type="button"
                          className="button"
                          onClick={() => setSelected(request)}
                        >
                          مراجعة
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav className="pager" aria-label="الصفحات">
            <button
              type="button"
              className="button button-secondary"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              السابق
            </button>
            <span>
              صفحة {page} من {pages}، عدد الطلبات {data.total}
            </span>
            <button
              type="button"
              className="button button-secondary"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              التالي
            </button>
          </nav>
        </>
      )}

      {selected && clinics && (
        <DecisionDialog
          request={selected}
          workingHours={
            clinics.find((c) => c.clinicId === selected.clinic.clinicId)?.workingHours ?? []
          }
          onClose={() => setSelected(null)}
          onDecided={() => {
            setSelected(null);
            reload();
          }}
        />
      )}
    </section>
  );
}
