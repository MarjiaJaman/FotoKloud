import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import Navbar from "../components/Navbar";

function getInitials(name = "") {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ProfilePage() {
  const navigate         = useNavigate();
  const [user, setUser]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]    = useState("");

  useEffect(() => {
    api
      .get("/user/profile")
      .then(({ user }) => setUser(user))
      .catch((err) => {
        if (err.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          setError("Failed to load profile.");
        }
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="spinner spinner-primary" style={{ width: 28, height: 28, borderWidth: 3 }} />
        <span>Loading your profile…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loading-screen">
        <p style={{ color: "var(--clr-error)" }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="page-layout">
      <Navbar />

      <main className="page-content">
        <h1 className="page-title">My Profile</h1>

        {/* Profile card */}
        <div className="profile-card">
          <div className="avatar">{getInitials(user?.name)}</div>
          <div className="profile-info">
            <p className="profile-name">{user?.name}</p>
            <p className="profile-email">{user?.email}</p>
            <p className="profile-meta">
              Member since {formatDate(user?.created_at)}
            </p>
          </div>
          <span className="badge">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
              <circle cx="5" cy="5" r="5" />
            </svg>
            Active
          </span>
        </div>

        {/* Photo gallery — placeholder */}
        <div className="section-card">
          <div className="section-header">
            <span className="section-title">My Photos</span>
            <button className="btn btn-outline btn-sm" disabled>
              + Upload
            </button>
          </div>
          <div className="empty-state">
            <svg
              className="empty-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <p className="empty-title">No photos yet</p>
            <p className="empty-desc">
              Upload your first photo to get started with FotoKloud
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
