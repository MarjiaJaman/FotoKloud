import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import Navbar from "../components/Navbar";
import "./UserProfilePage.css";

const getInitials = (name = "") =>
  name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";

const formatDate = (str) =>
  str ? new Date(str).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—";

export default function UserProfilePage() {
  const { userId }   = useParams();
  const navigate     = useNavigate();
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    api.get(`/user/${userId}`)
      .then(({ user }) => setUser(user))
      .catch((err) => {
        if (err.status === 401) { localStorage.removeItem("token"); navigate("/login"); return; }
        setError(err.message || "Failed to load profile");
      })
      .finally(() => setLoading(false));
  }, [userId, navigate]);

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="spinner spinner-primary profile-loading-spin" />
        <span>Loading profile…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-layout">
        <Navbar />
        <main className="page-content page-content-narrow">
          <div className="user-profile-error">{error}</div>
        </main>
      </div>
    );
  }

  return (
    <div className="page-layout">
      <Navbar />
      <main className="page-content page-content-narrow">

        {/* Back link */}
        <button className="user-profile-back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        {/* Hero card */}
        <div className="profile-hero">
          <div className="profile-avatar-group">
            <div className="profile-avatar-btn">
              {user?.avatar_url
                ? <img src={user.avatar_url} alt={user.name} className="profile-avatar-img" />
                : <span className="profile-avatar-initials">{getInitials(user?.name)}</span>
              }
            </div>
          </div>
          <div className="profile-hero-info">
            <p className="profile-hero-name">{user?.name}</p>
            <p className="profile-hero-since">Member since {formatDate(user?.created_at)}</p>
          </div>
        </div>

        {/* Info */}
        <div className="profile-section">
          <div className="profile-section-header">
            <span className="profile-section-title">Account Details</span>
          </div>
          <div className="profile-section-body">
            <dl className="profile-info-list">
              <div>
                <dt className="profile-info-label">Full name</dt>
                <dd className="profile-info-value">{user?.name}</dd>
              </div>
              <div>
                <dt className="profile-info-label">Member since</dt>
                <dd className="profile-info-value">{formatDate(user?.created_at)}</dd>
              </div>
            </dl>
          </div>
        </div>

      </main>
    </div>
  );
}
