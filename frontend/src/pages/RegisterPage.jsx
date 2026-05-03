import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import PasswordInput from "../components/PasswordInput";

const CameraIcon = () => (
  <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm]               = useState({ name: "", email: "", password: "", confirm: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError]             = useState("");
  const [loading, setLoading]         = useState(false);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setFieldErrors((fe) => ({ ...fe, [e.target.name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim())              errs.name     = "Name is required";
    if (!form.email.trim())             errs.email    = "Email is required";
    if (form.password.length < 8)       errs.password = "Minimum 8 characters";
    if (form.password !== form.confirm) errs.confirm  = "Passwords do not match";
    return errs;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }

    setLoading(true);
    try {
      await api.post("/auth/register", { name: form.name, email: form.email, password: form.password });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(err.errors?.join(" · ") || err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type = "text", opts = {}) => (
    <div className="form-group">
      <label className="form-label" htmlFor={name}>
        {label}<span className="required-star">*</span>
      </label>
      {type === "password" ? (
        <PasswordInput
          id={name} name={name} value={form[name]} onChange={onChange}
          placeholder={opts.placeholder || "••••••••"}
          autoComplete={opts.autoComplete}
          className={`form-input${fieldErrors[name] ? " has-error" : ""}`}
        />
      ) : (
        <input
          id={name} name={name} type={type}
          className={`form-input${fieldErrors[name] ? " has-error" : ""}`}
          value={form[name]} onChange={onChange}
          placeholder={opts.placeholder} autoComplete={opts.autoComplete}
          autoFocus={opts.autoFocus}
        />
      )}
      {fieldErrors[name] && <p className="field-error">{fieldErrors[name]}</p>}
    </div>
  );

  return (
    <div className="auth-page">
      {/* ── Left brand panel ── */}
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="auth-brand-logo"><CameraIcon /></div>
          <h1 className="auth-brand-name">FotoKloud</h1>
          <p className="auth-brand-tagline">Start storing your memories in the cloud today — free forever.</p>
          <div className="auth-brand-features">
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon">⚡</div>
              <span>Set up in under a minute</span>
            </div>
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon">📸</div>
              <span>Upload unlimited albums</span>
            </div>
            <div className="auth-brand-feature">
              <div className="auth-brand-feature-icon">🎞️</div>
              <span>Beautiful lightbox gallery viewer</span>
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

          <h1 className="form-heading">Create your account</h1>
          <p className="form-subheading">Start storing your memories in the cloud</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={onSubmit} noValidate>
            {field("name",     "Full name",        "text",     { placeholder: "Name",          autoComplete: "name",         autoFocus: true })}
            {field("email",    "Email address",    "email",    { placeholder: "Email Address",   autoComplete: "email"         })}
            {field("password", "Password",         "password", { autoComplete: "new-password" })}
            {field("confirm",  "Confirm password", "password", { autoComplete: "new-password" })}

            <button type="submit" className="btn btn-primary mt-form" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating account…</> : "Create account"}
            </button>
          </form>

          <div className="form-footer">
            Already have an account?{" "}
            <Link to="/login" className="link">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
