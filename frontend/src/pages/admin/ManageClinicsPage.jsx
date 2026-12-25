// US-13 and US-14: add, edit, activate, deactivate and delete clinics (/admin/clinics)
import { useState } from 'react';
import { deleteClinic, getAllClinics, setClinicActive } from '../../api/clinics';
import ClinicForm from '../../components/ClinicForm';
import Dialog from '../../components/Dialog';
import FormError from '../../components/FormError';
import PageState from '../../components/PageState';
import WeekStrip from '../../components/WeekStrip';
import { useToast } from '../../context/ToastContext';
import useApi from '../../hooks/useApi';

export default function ManageClinicsPage() {
  const { data: clinics, loading, error, reload } = useApi(getAllClinics);
  const [editing, setEditing] = useState(null); // a clinic, or 'new'
  const [deleting, setDeleting] = useState(null); // a clinic
  const [actionError, setActionError] = useState(null);
  const showToast = useToast();

  /** Runs one action, then shows a message and loads the list again. */
  const run = async (action, message) => {
    setActionError(null);
    try {
      await action();
      showToast(message);
      reload();
    } catch (err) {
      setActionError(err);
    }
  };

  const toggle = ({ clinicId, isActive }) =>
    run(
      () => setClinicActive(clinicId, !isActive),
      isActive ? 'أُوقفت العيادة ولن يراها المرضى' : 'فُعّلت العيادة',
    );

  return (
    <section className="container">
      <div className="page-head">
        <h1>إدارة العيادات</h1>
        <button type="button" className="button" onClick={() => setEditing('new')}>
          إضافة عيادة
        </button>
      </div>

      <FormError error={actionError} />
      <PageState loading={loading} error={error} onRetry={reload} />

      <ul className="directory">
        {clinics?.map((clinic) => (
          <li
            key={clinic.clinicId}
            className={clinic.isActive ? 'directory-row' : 'directory-row directory-row-off'}
          >
            <div className="directory-name">
              <h2>{clinic.name}</h2>
              <p className="muted">
                {clinic.isActive ? clinic.location : 'متوقفة، لا تظهر للمرضى'}
              </p>
            </div>
            <WeekStrip workingHours={clinic.workingHours} />
            <div className="row-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setEditing(clinic)}
              >
                تعديل
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => toggle(clinic)}
              >
                {clinic.isActive ? 'إيقاف' : 'تفعيل'}
              </button>
              <button
                type="button"
                className="button button-danger"
                onClick={() => setDeleting(clinic)}
              >
                حذف
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <ClinicForm
          clinic={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      {deleting && (
        <Dialog title={`حذف ${deleting.name}؟`} onClose={() => setDeleting(null)}>
          <p>لا يمكن التراجع عن الحذف. إذا كانت للعيادة طلبات سابقة فأوقفها بدلاً من حذفها.</p>
          <div className="dialog-actions">
            <button
              type="button"
              className="button button-danger"
              onClick={() => {
                run(() => deleteClinic(deleting.clinicId), 'حُذفت العيادة');
                setDeleting(null);
              }}
            >
              حذف العيادة
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setDeleting(null)}
            >
              رجوع
            </button>
          </div>
        </Dialog>
      )}
    </section>
  );
}
