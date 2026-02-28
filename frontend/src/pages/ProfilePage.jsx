import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import Navbar from "../components/Navbar";
import { useToast } from "../hooks/useToast";

const getInitials = (name = "") =>
  name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";

const formatDate = (str) =>
  str ? new Date(str).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—";

export default function ProfilePage() {
  const navigate       = useNavigate();
  const { addToast }   = useToast();

  const [user,    setUser]    = useState(null);
  const [stats,   setStats]   = useState({ albums: 0, photos: 0 });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name,    setName]    = useState("");
  const [saving,  setSaving]  = useState(false);

  useEffect(() => {
    api.get("/user/profile")
      .then(({ user, stats }) => {
        setUser(user);
        setStats(stats ?? { albums: 0, photos: 0 });
        setName(user.name);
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
      // Sync name in navbar localStorage
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...stored, name: updated.name }));
      setEditing(false);
      addToast("Profile updated successfully", "success");
    } catch (err) {
      addToast(err.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="spinner spinner-primary" style={{ width: 28, height: 28, borderWidth: 3 }} />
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
          <div className="profile-hero-avatar">{getInitials(user?.name)}</div>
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
          <div className="stat-card" style={{ cursor: "pointer" }} onClick={() => navigate("/albums")}>
            <div className="stat-number">→</div>
            <div className="stat-label">View Albums</div>
          </div>
        </div>

        {/* Edit name */}
        <div className="profile-section">
          <div className="profile-section-header">
            <span className="profile-section-title">Account Details</span>
            {!editing && (
              <button className="btn btn-outline btn-sm" style={{ width: "auto" }} onClick={() => { setEditing(true); setName(user?.name || ""); }}>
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
                <div style={{ display: "flex", gap: ".625rem", marginTop: ".5rem" }}>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ width: "auto" }} disabled={saving || !name.trim()}>
                    {saving ? <><span className="spinner" /> Saving…</> : "Save changes"}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" style={{ width: "auto" }} onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <dl style={{ display: "grid", gap: ".875rem" }}>
                <div>
                  <dt style={{ fontSize: ".8125rem", color: "var(--clr-muted)", fontWeight: 500, marginBottom: ".25rem" }}>Full name</dt>
                  <dd style={{ fontSize: ".9375rem", color: "var(--clr-text)", fontWeight: 500 }}>{user?.name}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: ".8125rem", color: "var(--clr-muted)", fontWeight: 500, marginBottom: ".25rem" }}>Email address</dt>
                  <dd style={{ fontSize: ".9375rem", color: "var(--clr-text)", fontWeight: 500 }}>{user?.email}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
