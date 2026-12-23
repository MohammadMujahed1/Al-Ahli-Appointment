// The API answers with an error code. This file turns the code into a clear Arabic sentence.
const MESSAGES = {
  VALIDATION_ERROR: 'بعض الحقول غير صحيحة. راجعها ثم أعد المحاولة.',
  INVALID_CREDENTIALS: 'رقم الجوال أو كلمة المرور غير صحيحة.',
  UNAUTHENTICATED: 'انتهت جلستك. سجّل الدخول مرة أخرى.',
  FORBIDDEN: 'هذه الصفحة غير متاحة لحسابك.',
  NOT_FOUND: 'لم نجد ما تبحث عنه.',
  PHONE_TAKEN: 'رقم الجوال هذا مسجّل من قبل. سجّل الدخول بدلاً من إنشاء حساب.',
  CLINIC_INACTIVE: 'هذه العيادة لا تستقبل طلبات حالياً. اختر عيادة أخرى.',
  DATE_OUT_OF_RANGE: 'اختر تاريخاً من الغد وحتى 30 يوماً.',
  CLINIC_CLOSED_ON_DAY: 'العيادة لا تعمل في هذا اليوم. اختر يوماً آخر.',
  DUPLICATE_REQUEST: 'لديك طلب لهذه العيادة في التاريخ نفسه.',
  PENDING_LIMIT: 'لديك 3 طلبات قيد المراجعة. انتظر الرد عليها أو ألغِ واحداً منها.',
  INVALID_STATUS: 'تغيّرت حالة هذا الطلب ولم يعد هذا الإجراء ممكناً. حدّث الصفحة.',
  TOO_LATE_TO_CANCEL: 'يمكن الإلغاء حتى اليوم السابق للموعد فقط.',
  TIME_OUTSIDE_HOURS: 'هذا الوقت خارج ساعات عمل العيادة.',
  CLINIC_NAME_TAKEN: 'توجد عيادة أخرى بهذا الاسم.',
  CLINIC_HAS_REQUESTS: 'لهذه العيادة طلبات سابقة، لذلك يمكن إيقافها فقط ولا يمكن حذفها.',
  TOO_MANY_REQUESTS: 'عدد كبير من الطلبات. انتظر دقيقة ثم أعد المحاولة.',
};

export function errorMessage(error) {
  if (!error.response) return 'تعذّر الاتصال بالخادم. تأكد من الإنترنت ثم أعد المحاولة.';

  const { code, details } = error.response.data?.error ?? {};
  if (code === 'ACCOUNT_LOCKED') {
    return `أُقفل الحساب بعد 5 محاولات خاطئة. أعد المحاولة بعد ${details.retryAfterMinutes} دقيقة.`;
  }
  return MESSAGES[code] ?? 'حدث خطأ غير متوقع. أعد المحاولة بعد قليل.';
}
