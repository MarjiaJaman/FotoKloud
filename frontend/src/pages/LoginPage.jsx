import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { api } from "../api/client";
import PasswordInput from "../components/PasswordInput";
import "./LoginPage.css";

const CameraIcon = () => (
  <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm]       = useState({ email: "", password: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const justRegistered  = location.state?.registered;
  const passwordReset   = location.state?.passwordReset;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await api.post("/auth/login", form);
      localStorage.setItem("token", token);
      if (user) localStorage.setItem("user", JSON.stringify(user));
      navigate("/albums");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* ── Left brand panel ── */}
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="auth-brand-logo"><CameraIcon /></div>
          <h1 className="auth-brand-name">FotoKloud</h1>
          <p className="auth-brand-tagline">Your memories, beautifully stored and always accessible.</p>
          <div className="auth-brand-features">
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon">🖼️</div>
              <span>Organize photos into beautiful albums</span>
            </div>
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon">☁️</div>
              <span>Secure cloud storage with MinIO</span>
            </div>
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon">🔒</div>
              <span>Private & JWT-protected accounts</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="auth-form-panel">
        <div className="auth-card">
          {/* Mobile brand */}
          <div className="auth-mobile-brand">
            <div className="navbar-logo-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
            <span className="navbar-logo-name">FotoKloud</span>
          </div>

          {justRegistered  && <div className="alert alert-success">🎉 Account created! Sign in to get started.</div>}
          {passwordReset   && <div className="alert alert-success">✓ Password reset. Sign in with your new password.</div>}

          <h1 className="form-heading">Welcome back</h1>
          <p className="form-subheading">Sign in to your account</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={onSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email address</label>
              <input
                id="email" name="email" type="email"
                className="form-input" value={form.email} onChange={onChange}
                placeholder="Email Address" autoComplete="email" autoFocus required
              />
            </div>

            <div className="form-group">
              <div className="label-row">
                <label className="form-label" htmlFor="password">Password</label>
                <Link to="/forgot-password" className="link login-forgot-link">Forgot password?</Link>
              </div>
              <PasswordInput
                id="password" name="password" value={form.password} onChange={onChange}
                placeholder="Enter your password" autoComplete="current-password" className="form-input"
              />
            </div>

            <button type="submit" className="btn btn-primary mt-form" disabled={loading}>
              {loading ? <><span className="spinner" /> Signing in…</> : "Sign in"}
            </button>
          </form>

          <div className="form-footer">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="link">Create one free</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
