// Checks a form before it is sent, so the user sees the problem next to the field at once.
// The API checks the same rules again: a browser check can always be bypassed.
import { todayInHebron } from './format';

const isPhone = (phone) => /^05\d{8}$/.test(phone);
const isStrongPassword = (password) =>
  password.length >= 8 && password.length <= 72 && /\p{L}/u.test(password) && /\d/.test(password);

/** Returns { fieldName: message } with only the wrong fields. */
export function validateLogin({ phone, password }) {
  const errors = {};
  if (!isPhone(phone)) errors.phone = 'اكتب رقم جوال من 10 أرقام يبدأ بـ 05';
  if (!password) errors.password = 'اكتب كلمة المرور';
  return errors;
}

export function validateRegistration({ fullName, phone, dateOfBirth, password, confirmPassword }) {
  const errors = {};
  if (fullName.trim().length < 3) errors.fullName = 'اكتب الاسم الكامل';
  if (!isPhone(phone)) errors.phone = 'اكتب رقم جوال من 10 أرقام يبدأ بـ 05';
  if (!dateOfBirth || dateOfBirth > todayInHebron()) errors.dateOfBirth = 'اختر تاريخ ميلاد صحيحاً';
  if (!isStrongPassword(password)) {
    errors.password = 'كلمة المرور 8 خانات على الأقل، فيها حرف ورقم';
  }
  if (confirmPassword !== password) errors.confirmPassword = 'كلمتا المرور غير متطابقتين';
  return errors;
}

export function validateClinic({ name, location, workingHours }) {
  const errors = {};
  if (name.trim().length < 3) errors.name = 'اكتب اسم العيادة';
  if (location.trim().length < 3) errors.location = 'اكتب موقع العيادة';
  if (workingHours.length === 0) errors.workingHours = 'اختر يوم عمل واحداً على الأقل';
  else if (workingHours.some((h) => !h.startTime || !h.endTime || h.startTime >= h.endTime)) {
    errors.workingHours = 'وقت البداية يجب أن يكون قبل وقت النهاية في كل يوم';
  }
  return errors;
}
