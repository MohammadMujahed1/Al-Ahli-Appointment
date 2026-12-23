// What a page shows while its data is loading, or when loading failed.
import { errorMessage } from '../utils/errors';

export default function PageState({ loading, error, onRetry }) {
  if (loading) {
    return (
      <p className="page-state" role="status">
        جارٍ التحميل…
      </p>
    );
  }
  if (!error) return null;
  return (
    <div className="page-state" role="alert">
      <p>{errorMessage(error)}</p>
      {onRetry && (
        <button type="button" className="button button-secondary" onClick={onRetry}>
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}
