import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import BrandIcon from "../components/BrandIcon";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError]     = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setFieldErrors((fe) => ({ ...fe, [e.target.name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim())           errs.name     = "Name is required";
    if (!form.email.trim())          errs.email    = "Email is required";
    if (form.password.length < 8)    errs.password = "Password must be at least 8 characters";
    if (form.password !== form.confirm) errs.confirm = "Passwords do not match";
    return errs;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }

    setLoading(true);
    try {
      await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      if (err.errors?.length) {
        setError(err.errors.join(" · "));
      } else {
        setError(err.message || "Registration failed. Please try again.");
      }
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

        <h1 className="form-heading">Create your account</h1>
        <p className="form-subheading">Start storing your memories in the cloud</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              type="text"
              className={`form-input${fieldErrors.name ? " has-error" : ""}`}
              value={form.name}
              onChange={onChange}
              placeholder="Name"
              autoComplete="name"
              autoFocus
            />
            {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className={`form-input${fieldErrors.email ? " has-error" : ""}`}
              value={form.email}
              onChange={onChange}
              placeholder="Email"
              autoComplete="email"
            />
            {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              className={`form-input${fieldErrors.password ? " has-error" : ""}`}
              value={form.password}
              onChange={onChange}
              placeholder="••••••••"
              autoComplete="new-password"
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
            {loading ? <><span className="spinner" /> Creating account…</> : "Create account"}
          </button>
        </form>

        <div className="form-footer">
          Already have an account?{" "}
          <Link to="/login" className="link">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
