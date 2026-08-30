import { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastContext = createContext(null);

let toastIdCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const showToast = useCallback((message, options = {}) => {
    const id = ++toastIdCounter;
    const toast = {
      id,
      message,
      type: options.type || 'success',
      duration: options.duration != null ? options.duration : 3500,
      action: options.action || null,
    };
    setToasts((prev) => [...prev, toast]);
    timers.current[id] = setTimeout(() => dismiss(id), toast.duration);
    return id;
  }, [dismiss]);

  const success = useCallback((message, options = {}) => showToast(message, { ...options, type: 'success' }), [showToast]);
  const error = useCallback((message, options = {}) => showToast(message, { ...options, type: 'error', duration: options.duration != null ? options.duration : 5000 }), [showToast]);
  const info = useCallback((message, options = {}) => showToast(message, { ...options, type: 'info' }), [showToast]);

  return (
    <ToastContext.Provider value={{ success, error, info, dismiss }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="toast-container" aria-live="assertive">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <span className="toast-icon">
            {toast.type === 'success' ? '\u2714' : toast.type === 'error' ? '\u26A0' : '\u2139'}
          </span>
          <span className="toast-message">{toast.message}</span>
          <button
            className="toast-close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss"
          >
            {'\u2715'}
          </button>
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
}
