// The answer of the server when a form could not be saved.
import { errorMessage } from '../utils/errors';

export default function FormError({ error }) {
  if (!error) return null;
  return (
    <p className="form-error" role="alert">
      {errorMessage(error)}
    </p>
  );
}
