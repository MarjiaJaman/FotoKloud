import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import PasswordInput from "../components/PasswordInput";

export default function ResetPasswordPage() {
  const [searchParams]                = useSearchParams();
  const navigate                      = useNavigate();
  const token                         = searchParams.get("token") || "";
  const [form, setForm]               = useState({ password: "", confirm: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError]             = useState("");
  const [loading, setLoading]         = useState(false);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setFieldErrors((fe) => ({ ...fe, [e.target.name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (form.password.length < 8)          errs.password = "Minimum 8 characters";
    if (form.password !== form.confirm)    errs.confirm  = "Passwords do not match";
    return errs;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { token, newPassword: form.password });
      navigate("/login", { state: { passwordReset: true } });
    } catch (err) {
      setError(err.message || "Failed to reset. The link may have expired.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="auth-centered-page">
        <div className="auth-centered-card" style={{ textAlign: "center" }}>
          <p style={{ color: "var(--clr-error)", marginBottom: "1rem" }}>Invalid or missing reset token.</p>
          <Link to="/forgot-password" className="link">Request a new link</Link>
        </div>
      </div>
    );
  }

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

        <h1 className="form-heading">Set new password</h1>
        <p className="form-subheading">Choose a strong password for your account</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="password">New password</label>
            <PasswordInput
              id="password" name="password" value={form.password} onChange={onChange}
              placeholder="Min. 8 characters" autoComplete="new-password" autoFocus
              className={`form-input${fieldErrors.password ? " has-error" : ""}`}
            />
            {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirm">Confirm password</label>
            <PasswordInput
              id="confirm" name="confirm" value={form.confirm} onChange={onChange}
              placeholder="Re-enter password" autoComplete="new-password"
              className={`form-input${fieldErrors.confirm ? " has-error" : ""}`}
            />
            {fieldErrors.confirm && <p className="field-error">{fieldErrors.confirm}</p>}
          </div>

          <button type="submit" className="btn btn-primary mt-form" disabled={loading}>
            {loading ? <><span className="spinner" /> Resetting…</> : "Reset password"}
          </button>
        </form>

        <div className="form-footer">
          <Link to="/login" className="link">← Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
