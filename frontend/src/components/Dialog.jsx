// A window above the page, built on the browser's own <dialog>: it keeps the keyboard focus
// inside and closes with the Escape key without extra code.
import { useEffect, useRef } from 'react';

export default function Dialog({ title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const onCancel = (event) => {
    event.preventDefault(); // let React remove the dialog
    onClose();
  };

  return (
    <dialog ref={ref} className="dialog" aria-labelledby="dialog-title" onCancel={onCancel}>
      <h2 id="dialog-title">{title}</h2>
      {children}
    </dialog>
  );
}
