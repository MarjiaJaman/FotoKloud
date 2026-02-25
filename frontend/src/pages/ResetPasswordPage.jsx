import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import BrandIcon from "../components/BrandIcon";

export default function ResetPasswordPage() {
  const [searchParams]        = useSearchParams();
  const navigate              = useNavigate();
  const token                 = searchParams.get("token") || "";
  const [form, setForm]       = useState({ password: "", confirm: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setFieldErrors((fe) => ({ ...fe, [e.target.name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (form.password.length < 8)          errs.password = "Password must be at least 8 characters";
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
      setError(err.message || "Failed to reset password. The link may have expired.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <p style={{ color: "var(--clr-error)", marginBottom: "1rem" }}>
            Invalid or missing reset token.
          </p>
          <Link to="/forgot-password" className="link">Request a new link</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand">
          <BrandIcon />
          <span className="brand-name">FotoKloud</span>
        </div>

        <h1 className="form-heading">Set new password</h1>
        <p className="form-subheading">Choose a strong password for your account</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="password">New password</label>
            <input
              id="password"
              name="password"
              type="password"
              className={`form-input${fieldErrors.password ? " has-error" : ""}`}
              value={form.password}
              onChange={onChange}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
              autoFocus
            />
            {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirm">Confirm password</label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              className={`form-input${fieldErrors.confirm ? " has-error" : ""}`}
              value={form.confirm}
              onChange={onChange}
              placeholder="••••••••"
              autoComplete="new-password"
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
