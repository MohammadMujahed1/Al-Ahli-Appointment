// US-04 and US-05: the clinic directory. Choosing a day in the week bar filters the list.
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { getClinics } from '../api/clinics';
import PageState from '../components/PageState';
import WeekStrip from '../components/WeekStrip';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';
import useDebounce from '../hooks/useDebounce';
import { DAY_NAMES, WEEK_ORDER, formatTime } from '../utils/format';

export default function ClinicsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [day, setDay] = useState(null); // null = every day

  const searchText = useDebounce(search.trim());
  const load = useCallback(
    () => getClinics({ search: searchText || undefined, day: day ?? undefined }),
    [searchText, day],
  );
  const { data: clinics, loading, error, reload } = useApi(load);

  return (
    <>
      <section className="directory-head">
        <div className="container">
          <h1>اختر العيادة واطلب موعدك</h1>
          <p>اطلب الموعد من هنا، ويرد عليك موظف الاستقبال بوقت محدد.</p>

          <div className="directory-search">
            <label htmlFor="search">اسم العيادة</label>
            <input
              id="search"
              type="search"
              value={search}
              placeholder="مثال: القلب"
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="week-filter" role="group" aria-label="اعرض العيادات التي تعمل يوم">
            {WEEK_ORDER.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={day === d}
                onClick={() => setDay(day === d ? null : d)}
              >
                {DAY_NAMES[d]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container">
        <PageState loading={loading} error={error} onRetry={reload} />

        {clinics?.length === 0 && (
          <div className="page-state">
            <p>لا توجد عيادة مطابقة. جرّب اسماً آخر أو يوماً آخر.</p>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => {
                setSearch('');
                setDay(null);
              }}
            >
              عرض كل العيادات
            </button>
          </div>
        )}

        <ul className="directory">
          {clinics?.map((clinic) => (
            <li key={clinic.clinicId} className="directory-row">
              <div className="directory-name">
                <h2>{clinic.name}</h2>
                <p>{clinic.description}</p>
                <p className="muted">{clinic.location}</p>
              </div>
              <div>
                <WeekStrip workingHours={clinic.workingHours} />
                <p className="hours">{describeHours(clinic.workingHours)}</p>
              </div>
              {user?.role !== 'RECEPTIONIST' && (
                <Link className="button" to={`/requests/new/${clinic.clinicId}`}>
                  اطلب موعداً
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/** One sentence when every day has the same hours, otherwise the hours of each day. */
function describeHours(workingHours) {
  const text = (h) => `من ${formatTime(h.startTime)} إلى ${formatTime(h.endTime)}`;
  const different = new Set(workingHours.map(text));
  if (different.size === 1) return [...different][0];
  return workingHours.map((h) => `${DAY_NAMES[h.dayOfWeek]} ${text(h)}`).join('، ');
}
