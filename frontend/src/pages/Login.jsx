import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { apiFetch, setStoredAuth } from "../api.js";
import "../App.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setStoredAuth({ token: data.token, user: data.user });
      if (from && (from === "/admin" || from === "/worker")) {
        navigate(from, { replace: true });
        return;
      }
      if (data.user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/worker", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="card login-card">
        <h2 style={{ marginTop: 0, color: "var(--navy)" }}>Sign in</h2>
        <p className="subtitle">Task Manager — Admin or Worker</p>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%" }}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="hint">
          Sample accounts (after <code>npm run seed</code> in backend):<br />
          Admin: <code>admin@gmail.com</code> / <code>admin123</code>
          <br />
          Worker: <code>user@gmail.com</code> / <code>user123</code>
        </p>
        <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
          <Link to="/">Home</Link>
        </p>
      </div>
    </div>
  );
}
