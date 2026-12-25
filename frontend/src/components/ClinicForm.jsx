// US-13: the form for a new clinic or an existing one, with one row per day of the week.
import { useState } from 'react';
import { createClinic, updateClinic } from '../api/clinics';
import { useToast } from '../context/ToastContext';
import { DAY_NAMES, WEEK_ORDER } from '../utils/format';
import { validateClinic } from '../utils/validation';
import Dialog from './Dialog';
import Field from './Field';
import FormError from './FormError';

const DEFAULT_HOURS = { startTime: '08:00', endTime: '14:00' };

export default function ClinicForm({ clinic, onClose, onSaved }) {
  const showToast = useToast();
  const [form, setForm] = useState({
    name: clinic?.name ?? '',
    description: clinic?.description ?? '',
    location: clinic?.location ?? '',
    workingHours: clinic?.workingHours ?? [],
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [sending, setSending] = useState(false);

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const toggleDay = (day) => {
    const others = form.workingHours.filter((h) => h.dayOfWeek !== day);
    const wasOpen = others.length < form.workingHours.length;
    setForm({
      ...form,
      workingHours: wasOpen ? others : [...others, { dayOfWeek: day, ...DEFAULT_HOURS }],
    });
  };

  const changeTime = (day, name, value) =>
    setForm({
      ...form,
      workingHours: form.workingHours.map((h) =>
        h.dayOfWeek === day ? { ...h, [name]: value } : h,
      ),
    });

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validateClinic(form);
    setErrors(found);
    setServerError(null);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    try {
      if (clinic) await updateClinic(clinic.clinicId, form);
      else await createClinic(form);
      showToast('حُفظت العيادة');
      onSaved();
    } catch (error) {
      setServerError(error);
      setSending(false);
    }
  };

  return (
    <Dialog title={clinic ? 'تعديل العيادة' : 'إضافة عيادة'} onClose={onClose}>
      <form className="form" onSubmit={onSubmit} noValidate>
        <Field
          label="اسم العيادة"
          name="name"
          maxLength={100}
          value={form.name}
          onChange={onChange}
          error={errors.name}
        />
        <Field
          label="الوصف (اختياري)"
          name="description"
          maxLength={500}
          value={form.description}
          onChange={onChange}
        />
        <Field
          label="الموقع"
          name="location"
          maxLength={150}
          value={form.location}
          onChange={onChange}
          error={errors.location}
        />

        <fieldset className="hours-editor">
          <legend>أيام وساعات العمل</legend>
          {WEEK_ORDER.map((day) => {
            const hours = form.workingHours.find((h) => h.dayOfWeek === day);
            return (
              <div key={day} className="hours-row">
                <label>
                  <input type="checkbox" checked={Boolean(hours)} onChange={() => toggleDay(day)} />
                  {DAY_NAMES[day]}
                </label>
                {hours ? (
                  <>
                    <input
                      type="time"
                      aria-label={`بداية يوم ${DAY_NAMES[day]}`}
                      value={hours.startTime}
                      onChange={(event) => changeTime(day, 'startTime', event.target.value)}
                    />
                    <span>إلى</span>
                    <input
                      type="time"
                      aria-label={`نهاية يوم ${DAY_NAMES[day]}`}
                      value={hours.endTime}
                      onChange={(event) => changeTime(day, 'endTime', event.target.value)}
                    />
                  </>
                ) : (
                  <span className="muted">مغلق</span>
                )}
              </div>
            );
          })}
          {errors.workingHours && (
            <p className="form-error" role="alert">
              {errors.workingHours}
            </p>
          )}
        </fieldset>

        <FormError error={serverError} />
        <div className="dialog-actions">
          <button type="submit" className="button" disabled={sending}>
            {sending ? 'جارٍ الحفظ…' : 'حفظ العيادة'}
          </button>
          <button type="button" className="button button-secondary" onClick={onClose}>
            رجوع
          </button>
        </div>
      </form>
    </Dialog>
  );
}
