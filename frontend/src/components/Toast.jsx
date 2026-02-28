import { useState, useCallback } from "react";
import { ToastCtx } from "../hooks/useToast";

/* ─── Icons ───────────────────────────────────────────────────── */
function ToastIcon({ type }) {
  if (type === "success") return <span>✓</span>;
  if (type === "error")   return <span>✕</span>;
  return <span>i</span>;
}

/* ─── Single Toast ────────────────────────────────────────────── */
function ToastItem({ toast, onRemove }) {
  return (
    <div className={`toast toast-${toast.type}`} role="alert">
      <div className="toast-icon"><ToastIcon type={toast.type} /></div>
      <span className="toast-message">{toast.message}</span>
      <button className="toast-close" onClick={() => onRemove(toast.id)} aria-label="Dismiss">×</button>
    </div>
  );
}

/* ─── Container ───────────────────────────────────────────────── */
function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}

/* ─── Provider ────────────────────────────────────────────────── */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      4500
    );
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastCtx.Provider value={{ addToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastCtx.Provider>
  );
}
