import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import BrandIcon from "../components/BrandIcon";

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
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand">
          <BrandIcon />
          <span className="brand-name">FotoKloud</span>
        </div>

        <h1 className="form-heading">Reset your password</h1>
        <p className="form-subheading">
          Enter your email and we&apos;ll send you a reset link
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        {success ? (
          <>
            <div className="alert alert-success">
              {success.message}
            </div>
            {/* Dev only — remove in production */}
            {success.token && (
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px dashed #cbd5e1",
                  borderRadius: 8,
                  padding: "0.75rem 1rem",
                  marginBottom: "1.25rem",
                  fontSize: "0.8rem",
                  color: "#64748b",
                  wordBreak: "break-all",
                }}
              >
                <strong style={{ display: "block", marginBottom: "0.25rem" }}>
                  Dev token (remove in production):
                </strong>
                <code style={{ color: "#4f46e5" }}>{success.token}</code>
                <br />
                <Link
                  to={`/reset-password?token=${success.token}`}
                  className="link"
                  style={{ marginTop: "0.5rem", display: "inline-block" }}
                >
                  → Use this token to reset
                </Link>
              </div>
            )}
          </>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                autoComplete="email"
                autoFocus
                required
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
