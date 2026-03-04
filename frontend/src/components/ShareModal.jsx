import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "../api/client";
import "./ShareModal.css";

const getInitials = (name = "") =>
  name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";

/* ─── Permission option ──────────────────────────────────────────── */
function PermOption({ icon, label, desc, active, onClick }) {
  return (
    <button
      type="button"
      className={`perm-option${active ? " perm-option--active" : ""}`}
      onClick={onClick}
    >
      <span className="perm-option-icon">{icon}</span>
      <span className="perm-option-text">
        <span className="perm-option-label">{label}</span>
        <span className="perm-option-desc">{desc}</span>
      </span>
      {active && <span className="perm-option-check">✓</span>}
    </button>
  );
}

/* ─── Single share row ──────────────────────────────────────────── */
function ShareRow({ share, albumId, onRevoked, onPermissionChanged }) {
  const [perm,    setPerm]    = useState(share.permission);
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handlePermChange = async (newPerm) => {
    if (newPerm === perm) { setOpen(false); return; }
    setLoading(true);
    try {
      await api.post(`/albums/${albumId}/shares`, { email: share.email, permission: newPerm });
      setPerm(newPerm);
      onPermissionChanged?.(share.user_id, newPerm);
    } catch { /* ignore */ } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  const handleRevoke = async () => {
    setLoading(true);
    try {
      await api.delete(`/albums/${albumId}/shares/${share.user_id}`);
      onRevoked(share.user_id);
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  };

  return (
    <div className="share-row">
      <div className="share-row-avatar">{getInitials(share.name)}</div>
      <div className="share-row-info">
        <p className="share-row-name">{share.name}</p>
        <p className="share-row-email">{share.email}</p>
      </div>
      <div className="share-row-right" ref={ref}>
        <button
          className={`share-perm-pill share-perm-pill--${perm}`}
          onClick={() => setOpen((v) => !v)}
          disabled={loading}
          title="Change permission"
        >
          {perm === "edit" ? "✏ Editor" : "👁 Viewer"}
          <span className="share-perm-chevron">▾</span>
        </button>
        {open && (
          <div className="share-perm-dropdown">
            <button className={`share-perm-drop-item${perm === "view" ? " active" : ""}`} onClick={() => handlePermChange("view")}>
              <span>👁</span><div><strong>Viewer</strong><span>Can view photos only</span></div>
              {perm === "view" && <span className="drop-check">✓</span>}
            </button>
            <button className={`share-perm-drop-item${perm === "edit" ? " active" : ""}`} onClick={() => handlePermChange("edit")}>
              <span>✏</span><div><strong>Editor</strong><span>Can add &amp; delete photos</span></div>
              {perm === "edit" && <span className="drop-check">✓</span>}
            </button>
            <div className="share-perm-drop-divider" />
            <button className="share-perm-drop-item share-perm-drop-item--danger" onClick={handleRevoke} disabled={loading}>
              <span>✕</span><div><strong>Remove access</strong><span>Revoke this person's access</span></div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── ShareModal ────────────────────────────────────────────────── */
export default function ShareModal({ open, albumId, onClose }) {
  // Step: "search" | "found"
  const [step,        setStep]        = useState("search");
  const [emailInput,  setEmailInput]  = useState("");
  const [searching,   setSearching]   = useState(false);
  const [searchError, setSearchError] = useState("");
  const [foundUser,   setFoundUser]   = useState(null);
  const [permission,  setPermission]  = useState("view");
  const [sharing,     setSharing]     = useState(false);
  const [shareError,  setShareError]  = useState("");
  const [shares,      setShares]      = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  // Reset + load shares when modal opens
  useEffect(() => {
    if (!open) return;
    setStep("search");
    setEmailInput("");
    setFoundUser(null);
    setPermission("view");
    setSearchError("");
    setShareError("");
    setLoadingList(true);
    api.get(`/albums/${albumId}/shares`)
      .then((data) => setShares(data.shares || []))
      .catch(() => setShares([]))
      .finally(() => setLoadingList(false));
  }, [open, albumId]);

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

  const handleSearch = async (e) => {
    e.preventDefault();
    const email = emailInput.trim().toLowerCase();
    if (!email) return;
    setSearchError("");
    setSearching(true);
    try {
      const data = await api.get(`/user/lookup?email=${encodeURIComponent(email)}`);
      setFoundUser(data.user);
      setStep("found");
    } catch (err) {
      setSearchError(err.message || "User not found");
    } finally {
      setSearching(false);
    }
  };

  const handleShare = async () => {
    setShareError("");
    setSharing(true);
    try {
      const data = await api.post(`/albums/${albumId}/shares`, {
        email: foundUser.email,
        permission,
      });
      setShares((prev) => {
        const filtered = prev.filter((s) => s.user_id !== foundUser.id);
        return [...filtered, data.share];
      });
      // Reset to search step
      setStep("search");
      setEmailInput("");
      setFoundUser(null);
      setPermission("view");
    } catch (err) {
      setShareError(err.message || "Failed to share album");
    } finally {
      setSharing(false);
    }
  };

  const handleRevoked = useCallback((userId) => {
    setShares((prev) => prev.filter((s) => s.user_id !== userId));
  }, []);

  const handlePermissionChanged = useCallback((userId, newPerm) => {
    setShares((prev) => prev.map((s) => s.user_id === userId ? { ...s, permission: newPerm } : s));
  }, []);

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Share album">
      <div className="modal share-modal" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="share-modal-header">
          <h3 className="modal-title">Share album</h3>
          <button className="share-close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {/* ── Step 1: Search ── */}
        {step === "search" && (
          <form className="share-search-form" onSubmit={handleSearch}>
            <div className="share-search-bar">
              <svg className="share-search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8.5" cy="8.5" r="5.5"/><path d="M15 15l-3-3"/>
              </svg>
              <input
                className="share-search-input"
                type="email"
                placeholder="Search by email address…"
                value={emailInput}
                onChange={(e) => { setEmailInput(e.target.value); setSearchError(""); }}
                autoFocus
              />
              <button
                type="submit"
                className="share-search-btn"
                disabled={searching || !emailInput.trim()}
              >
                {searching ? <span className="spinner" /> : "Search"}
              </button>
            </div>
            {searchError && (
              <div className="share-search-error">
                <svg viewBox="0 0 16 16" fill="currentColor" width="13" height="13"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 3a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/></svg>
                {searchError}
              </div>
            )}
          </form>
        )}

        {/* ── Step 2: Found user — pick permission ── */}
        {step === "found" && foundUser && (
          <div className="share-found-panel">
            {/* User profile card */}
            <div className="share-found-profile">
              <div className="share-found-avatar">{getInitials(foundUser.name)}</div>
              <div className="share-found-info">
                <p className="share-found-name">{foundUser.name}</p>
                <p className="share-found-email">{foundUser.email}</p>
              </div>
            </div>

            {/* Permission picker */}
            <p className="share-perm-heading">Choose access level</p>
            <div className="share-perm-options">
              <PermOption
                icon="👁"
                label="Viewer"
                desc="Can view photos only"
                active={permission === "view"}
                onClick={() => setPermission("view")}
              />
              <PermOption
                icon="✏️"
                label="Editor"
                desc="Can add & delete photos"
                active={permission === "edit"}
                onClick={() => setPermission("edit")}
              />
            </div>

            {shareError && <p className="share-search-error">{shareError}</p>}

            {/* Actions */}
            <div className="share-found-actions">
              <button className="share-back-btn" onClick={() => { setStep("search"); setShareError(""); }}>
                ← Back
              </button>
              <button className="btn btn-primary share-confirm-btn" onClick={handleShare} disabled={sharing}>
                {sharing ? <><span className="spinner" /> Sharing…</> : `Share as ${permission === "edit" ? "Editor" : "Viewer"}`}
              </button>
            </div>
          </div>
        )}

        {/* Divider */}
        <div className="share-divider" />

        {/* Current shares list */}
        <div className="share-list-section">
          <p className="share-list-heading">
            {shares.length > 0 ? `Shared with ${shares.length} person${shares.length !== 1 ? "s" : ""}` : "Not shared with anyone yet"}
          </p>
          <div className="share-list">
            {loadingList ? (
              <div className="share-list-loading"><span className="spinner" /></div>
            ) : shares.length === 0 ? (
              <p className="share-empty">Use the search above to share this album.</p>
            ) : (
              shares.map((s) => (
                <ShareRow
                  key={s.user_id}
                  share={s}
                  albumId={albumId}
                  onRevoked={handleRevoked}
                  onPermissionChanged={handlePermissionChanged}
                />
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
