import { useState, useRef, useEffect } from "react";
import "./AvatarModal.css";

const getInitials = (name = "") =>
  name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";

export default function AvatarModal({ open, user, onClose, onUploaded, onRemoved }) {
  const [preview,   setPreview]   = useState(null); // selected file preview URL
  const [file,      setFile]      = useState(null);
  const [dragOver,  setDragOver]  = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removing,  setRemoving]  = useState(false);
  const [error,     setError]     = useState("");
  const fileInputRef = useRef(null);

  // Clean up preview blob on close
  useEffect(() => {
    if (!open) {
      if (preview) URL.revokeObjectURL(preview);
      setPreview(null);
      setFile(null);
      setError("");
      setDragOver(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const pickFile = (picked) => {
    if (!picked) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(picked.type)) { setError("Only JPEG, PNG, WebP or GIF allowed."); return; }
    if (picked.size > 5 * 1024 * 1024)  { setError("File must be under 5 MB."); return; }
    setError("");
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(picked));
    setFile(picked);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    pickFile(e.dataTransfer.files?.[0]);
  };

  const handleSave = async () => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await fetch("/api/user/avatar", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Upload failed");
      onUploaded(data.avatar_url);
      onClose();
    } catch (err) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/user/avatar", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || "Remove failed"); }
      onRemoved();
      onClose();
    } catch (err) {
      setError(err.message || "Remove failed");
    } finally {
      setRemoving(false);
    }
  };

  if (!open) return null;

  const displaySrc = preview || user?.avatar_url;

  return (
    <div className="avatar-modal-overlay" onClick={onClose}>
      <div className="avatar-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Change profile photo">

        {/* Header */}
        <div className="avatar-modal-header">
          <h3 className="avatar-modal-title">Profile photo</h3>
          <button className="avatar-modal-close" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" width="18" height="18">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Avatar preview */}
        <div className="avatar-modal-preview-wrap">
          <div className="avatar-modal-preview">
            {displaySrc
              ? <img src={displaySrc} alt="Profile" className="avatar-modal-img" />
              : <span className="avatar-modal-initials">{getInitials(user?.name)}</span>
            }
            {/* Camera icon badge */}
            <button
              className="avatar-modal-camera-btn"
              onClick={() => fileInputRef.current?.click()}
              title="Upload photo"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
            </button>
          </div>

          {/* File selected indicator */}
          {file && (
            <p className="avatar-modal-file-name">
              <svg viewBox="0 0 16 16" fill="currentColor" width="12" height="12"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.53 5.78-4 4a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06l.97.97 3.47-3.47a.75.75 0 1 1 1.06 1.06z"/></svg>
              {file.name}
              <button className="avatar-modal-clear-file" onClick={() => { URL.revokeObjectURL(preview); setPreview(null); setFile(null); }}>✕</button>
            </p>
          )}
        </div>

        {/* Drop zone */}
        {!file && (
          <div
            className={`avatar-drop-zone${dragOver ? " drag-over" : ""}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <div className="avatar-drop-icon">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="40" height="40">
                <path d="M32 32 24 24l-8 8"/>
                <path d="M24 24v18"/>
                <path d="M41.4 36.4A10 10 0 0 0 36 18h-2.6A16 16 0 1 0 8 34.8"/>
              </svg>
            </div>
            <p className="avatar-drop-title">Drag a photo here</p>
            <p className="avatar-drop-sub">or</p>
            <span className="avatar-drop-btn">Choose a photo</span>
            <p className="avatar-drop-hint">JPEG · PNG · WebP · GIF — max 5 MB</p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="avatar-file-input"
          onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }}
        />

        {error && (
          <p className="avatar-modal-error">
            <svg viewBox="0 0 16 16" fill="currentColor" width="13" height="13"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 3a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/></svg>
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="avatar-modal-actions">
          <div className="avatar-modal-actions-left">
            {user?.avatar_url && !file && (
              <button
                className="avatar-remove-btn"
                onClick={handleRemove}
                disabled={removing || uploading}
              >
                {removing ? "Removing…" : "Remove photo"}
              </button>
            )}
          </div>
          <div className="avatar-modal-actions-right">
            <button className="avatar-cancel-btn" onClick={onClose} disabled={uploading || removing}>
              Cancel
            </button>
            <button
              className="avatar-save-btn"
              onClick={handleSave}
              disabled={!file || uploading || removing}
            >
              {uploading
                ? <><span className="spinner avatar-save-spinner" /> Saving…</>
                : "Save as profile photo"
              }
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
