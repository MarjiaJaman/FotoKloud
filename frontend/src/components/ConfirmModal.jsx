import { useEffect } from "react";
import "./ConfirmModal.css";

export default function ConfirmModal({
  open,
  title     = "Are you sure?",
  message,
  confirmLabel = "Delete",
  cancelLabel  = "Cancel",
  onConfirm,
  onCancel,
  icon = "🗑️",
}) {
  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === "Escape") onCancel(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onCancel]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onCancel} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-icon">{icon}</div>
        <h3 className="modal-title">{title}</h3>
        {message && <p className="modal-message">{message}</p>}
        <div className="modal-actions">
          <button className="btn btn-ghost btn-sm confirm-cancel-btn" onClick={onCancel}>{cancelLabel}</button>
          <button className="btn btn-danger btn-sm confirm-ok-btn" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
