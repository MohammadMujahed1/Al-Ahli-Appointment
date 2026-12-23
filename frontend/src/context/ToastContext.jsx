// Short messages after an action, for example "تم تأكيد الطلب". Any page can call:
//   const showToast = useToast();  showToast('...');
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ToastContext = createContext(null);
const VISIBLE_MS = 4000;

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null); // { text }
  const showToast = useCallback((text) => setToast({ text }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* aria-live: screen readers read the message without moving the focus */}
      <div className="toast-area" role="status" aria-live="polite">
        {toast && <div className="toast">{toast.text}</div>}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
