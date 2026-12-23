// A label, its input and an optional hint or error. The error is connected to the input
// (aria-describedby), so screen readers read it together with the field.
import { useId } from 'react';

export default function Field({ label, hint, error, as: Input = 'input', ...inputProps }) {
  const id = useId();
  const message = error || hint;
  return (
    <div className={error ? 'field field-invalid' : 'field'}>
      <label htmlFor={id}>{label}</label>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? `${id}-message` : undefined}
        {...inputProps}
      />
      {message && (
        <p id={`${id}-message`} className="field-message">
          {message}
        </p>
      )}
    </div>
  );
}
