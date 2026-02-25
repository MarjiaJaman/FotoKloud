import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import BrandIcon from "../components/BrandIcon";

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email: "", password: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token } = await api.post("/auth/login", form);
      localStorage.setItem("token", token);
      navigate("/profile");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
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

        <h1 className="form-heading">Welcome back</h1>
        <p className="form-subheading">Sign in to your account</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-input"
              value={form.email}
              onChange={onChange}
              placeholder="Email"
              autoComplete="email"
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <div className="label-row">
              <label className="form-label" htmlFor="password">Password</label>
              <Link to="/forgot-password" className="link" style={{ fontSize: "0.8rem" }}>
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              className="form-input"
              value={form.password}
              onChange={onChange}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary mt-form" disabled={loading}>
            {loading ? <><span className="spinner" /> Signing in…</> : "Sign in"}
          </button>
        </form>

        <div className="form-footer">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="link">Create one</Link>
        </div>
      </div>
    </div>
  );
}
