// Checks a form before it is sent, so the user sees the problem next to the field at once.
// The API checks the same rules again: a browser check can always be bypassed.
import { todayInHebron } from './format';

export const REQUIRED = 'هذا الحقل فارغ، الرجاء تعبئته';
export const MIN_AGE = 16; // the same number as in backend/src/validators/auth.validators.js

const isPhone = (phone) => /^05\d{8}$/.test(phone);
const isStrongPassword = (password) =>
  password.length >= 8 && password.length <= 72 && /\p{L}/u.test(password) && /\d/.test(password);

/** The last date of birth that is old enough today: '2026-12-28' -> '2010-12-28' */
export const latestBirthDate = (today = todayInHebron()) =>
  `${Number(today.slice(0, 4)) - MIN_AGE}${today.slice(4)}`;

/** Returns { fieldName: message } with only the wrong fields. */
export function validateLogin({ phone, password }) {
  const errors = {};
  if (!phone) errors.phone = REQUIRED;
  else if (!isPhone(phone)) errors.phone = 'اكتب رقم جوال من 10 أرقام يبدأ بـ 05';
  if (!password) errors.password = REQUIRED;
  return errors;
}

export function validateRegistration({ fullName, phone, dateOfBirth, password, confirmPassword }) {
  const errors = {};

  if (!fullName.trim()) errors.fullName = REQUIRED;
  else if (fullName.trim().length < 3) errors.fullName = 'اكتب الاسم الكامل';

  if (!phone) errors.phone = REQUIRED;
  else if (!isPhone(phone)) errors.phone = 'اكتب رقم جوال من 10 أرقام يبدأ بـ 05';

  if (!dateOfBirth) errors.dateOfBirth = REQUIRED;
  else if (dateOfBirth < '1900-01-01' || dateOfBirth > todayInHebron()) {
    errors.dateOfBirth = 'اختر تاريخ ميلاد صحيحاً';
  } else if (dateOfBirth > latestBirthDate()) {
    errors.dateOfBirth = `يجب أن يكون عمرك ${MIN_AGE} سنة على الأقل لإنشاء حساب`;
  }

  if (!password) errors.password = REQUIRED;
  else if (!isStrongPassword(password)) {
    errors.password = 'كلمة المرور 8 خانات على الأقل، فيها حرف ورقم';
  }

  if (!confirmPassword) errors.confirmPassword = REQUIRED;
  else if (confirmPassword !== password) errors.confirmPassword = 'كلمتا المرور غير متطابقتين';
  return errors;
}

export function validateClinic({ name, location, workingHours }) {
  const errors = {};
  if (!name.trim()) errors.name = REQUIRED;
  else if (name.trim().length < 3) errors.name = 'اسم العيادة 3 أحرف على الأقل';
  if (!location.trim()) errors.location = REQUIRED;
  else if (location.trim().length < 3) errors.location = 'موقع العيادة 3 أحرف على الأقل';

  if (workingHours.length === 0) errors.workingHours = 'اختر يوم عمل واحداً على الأقل';
  else if (workingHours.some((h) => !h.startTime || !h.endTime)) {
    errors.workingHours = 'عبّئ وقت البداية ووقت النهاية لكل يوم اخترته';
  } else if (workingHours.some((h) => h.startTime >= h.endTime)) {
    errors.workingHours = 'وقت البداية يجب أن يكون قبل وقت النهاية في كل يوم';
  }
  return errors;
}

/** The receptionist's answer: confirming needs a time, rejecting needs a reason (BR-09). */
export function validateDecision({ decision, appointmentTime, reason }) {
  if (decision === 'confirm') return appointmentTime ? {} : { appointmentTime: REQUIRED };
  return reason.trim() ? {} : { reason: REQUIRED };
}
