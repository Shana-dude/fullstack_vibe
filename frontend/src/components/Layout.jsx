import { useNavigate } from "react-router-dom";
import { clearStoredAuth, getStoredAuth } from "../api.js";
import "../App.css";

export default function Layout({ title, children }) {
  const navigate = useNavigate();
  const auth = getStoredAuth();

  function handleLogout() {
    clearStoredAuth();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>{title}</h1>
        <div className="app-header-actions">
          {auth?.user && (
            <span className="user-pill">
              {auth.user.name} · {auth.user.role}
            </span>
          )}
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <main className="page">{children}</main>
    </div>
  );
}
