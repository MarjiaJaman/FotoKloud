import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import Navbar from "../components/Navbar";
import { useToast } from "../hooks/useToast";
import { saveUser } from "../utils/userStore";
import "./ProfilePage.css";

const getInitials = (name = "") =>
  name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";

const formatDate = (str) =>
  str ? new Date(str).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—";

export default function ProfilePage() {
  const navigate       = useNavigate();
  const { addToast }   = useToast();

  const [user,         setUser]         = useState(null);
  const [stats,        setStats]        = useState({ albums: 0, photos: 0 });
  const [loading,      setLoading]      = useState(true);
  const [editing,      setEditing]      = useState(false);
  const [name,         setName]         = useState("");
  const [saving,       setSaving]       = useState(false);
  const [uploadingAvt, setUploadingAvt] = useState(false);

  const avatarInputRef = useRef(null);

  useEffect(() => {
    api.get("/user/profile")
      .then(({ user, stats }) => {
        setUser(user);
        setStats(stats ?? { albums: 0, photos: 0 });
        setName(user.name);
        saveUser({ name: user.name, avatar_url: user.avatar_url ?? null });
      })
      .catch((err) => {
        if (err.status === 401) { localStorage.removeItem("token"); navigate("/login"); }
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const { user: updated } = await api.put("/user/profile", { name: name.trim() });
      setUser(updated);
      saveUser({ name: updated.name });
      setEditing(false);
      addToast("Profile updated successfully", "success");
    } catch (err) {
      addToast(err.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) { addToast("Only JPEG, PNG, WebP or GIF allowed", "error"); return; }
    if (file.size > 5 * 1024 * 1024)  { addToast("File must be under 5 MB", "error"); return; }

    setUploadingAvt(true);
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
      setUser((u) => ({ ...u, avatar_url: data.avatar_url }));
      saveUser({ avatar_url: data.avatar_url });
      addToast("Profile photo updated", "success");
    } catch (err) {
      addToast(err.message || "Failed to upload photo", "error");
    } finally {
      setUploadingAvt(false);
      e.target.value = "";
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="spinner spinner-primary profile-loading-spin" />
        <span>Loading profile…</span>
      </div>
    );
  }

  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content page-content-narrow">

        {/* Hero card */}
        <div className="profile-hero">
          {/* Avatar */}
          <div className="profile-avatar-group">
            <button
              className={`profile-avatar-btn${uploadingAvt ? " uploading" : ""}`}
              onClick={() => !uploadingAvt && avatarInputRef.current?.click()}
              title="Change photo"
              aria-label="Change profile photo"
              disabled={uploadingAvt}
            >
              {user?.avatar_url
                ? <img src={user.avatar_url} alt={user.name} className="profile-avatar-img" />
                : <span className="profile-avatar-initials">{getInitials(user?.name)}</span>
              }
              {/* Upload ring spinner */}
              {uploadingAvt && <span className="profile-avatar-ring" />}
              {/* Camera icon overlay */}
              {!uploadingAvt && (
                <span className="profile-avatar-overlay">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                    <circle cx="12" cy="13" r="4"/>
                  </svg>
                </span>
              )}
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="profile-avatar-input"
              onChange={handleAvatarChange}
            />
          </div>

          {/* Info */}
          <div className="profile-hero-info">
            <p className="profile-hero-name">{user?.name}</p>
            <p className="profile-hero-email">{user?.email}</p>
            <p className="profile-hero-since">Member since {formatDate(user?.created_at)}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-number">{stats.albums}</div>
            <div className="stat-label">Albums</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.photos}</div>
            <div className="stat-label">Photos</div>
          </div>
          <div className="stat-card profile-stat-link" onClick={() => navigate("/albums")}>
            <div className="stat-number">→</div>
            <div className="stat-label">View Albums</div>
          </div>
        </div>

        {/* Edit name */}
        <div className="profile-section">
          <div className="profile-section-header">
            <span className="profile-section-title">Account Details</span>
            {!editing && (
              <button className="btn btn-outline btn-sm profile-edit-btn" onClick={() => { setEditing(true); setName(user?.name || ""); }}>
                Edit name
              </button>
            )}
          </div>
          <div className="profile-section-body">
            {editing ? (
              <form onSubmit={handleSaveName}>
                <div className="form-group">
                  <label className="form-label" htmlFor="edit-name">Full Name</label>
                  <input
                    id="edit-name" type="text" className="form-input"
                    value={name} onChange={(e) => setName(e.target.value)}
                    autoFocus maxLength={100}
                  />
                </div>
                <div className="profile-form-actions">
                  <button type="submit" className="btn btn-primary btn-sm profile-save-btn" disabled={saving || !name.trim()}>
                    {saving ? <><span className="spinner" /> Saving…</> : "Save changes"}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm profile-cancel-btn" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <dl className="profile-info-list">
                <div>
                  <dt className="profile-info-label">Full name</dt>
                  <dd className="profile-info-value">{user?.name}</dd>
                </div>
                <div>
                  <dt className="profile-info-label">Email address</dt>
                  <dd className="profile-info-value">{user?.email}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
