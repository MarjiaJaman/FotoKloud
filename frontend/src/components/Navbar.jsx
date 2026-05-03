import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";

function getInitials(name = "") {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
}

const readUser = () => {
  try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; }
};

export default function Navbar() {
  const navigate    = useNavigate();
  const [user, setUser] = useState(readUser);

  // Re-read whenever localStorage is updated (same-tab via custom event, or cross-tab via storage event)
  useEffect(() => {
    const sync = () => setUser(readUser());
    window.addEventListener("user-updated", sync);
    window.addEventListener("storage",      sync);
    return () => {
      window.removeEventListener("user-updated", sync);
      window.removeEventListener("storage",      sync);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <NavLink to="/albums" className="navbar-logo">
          <div className="navbar-logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
          <span className="navbar-logo-name">FotoKloud</span>
        </NavLink>

        <div className="navbar-nav">
          <NavLink
            to="/albums"
            className={({ isActive }) => `navbar-link${isActive ? " active" : ""}`}
          >
            Albums
          </NavLink>
          <NavLink
            to="/shared"
            className={({ isActive }) => `navbar-link${isActive ? " active" : ""}`}
          >
            Shared with me
          </NavLink>
        </div>
      </div>

      <div className="navbar-right">
        {user.name && (
          <div
            className="navbar-avatar"
            title={user.name}
            onClick={() => navigate("/profile")}
            style={{ cursor: "pointer", padding: 0, overflow: "hidden" }}
          >
            {user.avatar_url
              ? <img src={user.avatar_url} alt={user.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", display: "block" }} />
              : getInitials(user.name)
            }
          </div>
        )}
        <button className="navbar-logout-btn" onClick={handleLogout}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Sign out
        </button>
      </div>
    </nav>
  );
}
