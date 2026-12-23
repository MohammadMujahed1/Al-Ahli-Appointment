import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="container narrow">
      <h1>الصفحة غير موجودة</h1>
      <p>تأكد من الرابط، أو ابدأ من قائمة العيادات.</p>
      <Link className="button" to="/">
        عرض العيادات
      </Link>
    </section>
  );
}
