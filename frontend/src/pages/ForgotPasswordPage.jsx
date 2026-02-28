import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState("");
  const [success, setSuccess] = useState(null);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.post("/auth/forgot-password", { email });
      setSuccess(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-centered-page">
      <div className="auth-centered-card">
        <div className="brand">
          <div className="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
          <span className="brand-name">FotoKloud</span>
        </div>

        <h1 className="form-heading">Reset your password</h1>
        <p className="form-subheading">Enter your email and we'll send you a reset link</p>

        {error && <div className="alert alert-error">{error}</div>}

        {success ? (
          <>
            <div className="alert alert-success">{success.message}</div>
            {success.token && (
              <div style={{ background: "var(--clr-bg)", border: "1px dashed var(--clr-border-dk)", borderRadius: "var(--radius-md)", padding: ".875rem 1rem", marginBottom: "1.25rem", fontSize: ".8125rem", color: "var(--clr-muted)" }}>
                <strong style={{ display: "block", marginBottom: ".375rem", color: "var(--clr-text-2)" }}>Dev token (remove in production):</strong>
                <code style={{ color: "var(--clr-primary)", wordBreak: "break-all" }}>{success.token}</code>
                <br />
                <Link to={`/reset-password?token=${success.token}`} className="link" style={{ marginTop: ".5rem", display: "inline-block" }}>
                  → Use this token to reset
                </Link>
              </div>
            )}
          </>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email address</label>
              <input
                id="email" name="email" type="email"
                className="form-input" value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com" autoComplete="email" autoFocus required
              />
            </div>
            <button type="submit" className="btn btn-primary mt-form" disabled={loading}>
              {loading ? <><span className="spinner" /> Sending…</> : "Send reset link"}
            </button>
          </form>
        )}

        <div className="form-footer">
          <Link to="/login" className="link">← Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
