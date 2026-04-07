import { useEffect, useState } from "react";
import Layout from "../components/Layout.jsx";
import { apiFetch } from "../api.js";
import "../App.css";

export default function UserDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  async function loadTasks() {
    setError("");
    try {
      const data = await apiFetch("/api/tasks");
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function markComplete(id) {
    setActionId(id);
    try {
      await apiFetch(`/api/tasks/${id}/complete`, { method: "PUT" });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  }

  const pending = tasks.filter((t) => t.status === "pending");
  const done = tasks.filter((t) => t.status === "completed");

  return (
    <Layout title="My tasks">
      <div className="card">
        <h2>Assigned to you</h2>
        {loading && <p>Loading…</p>}
        {error && <div className="error-msg">{error}</div>}
        {!loading && !error && (
          <>
            <p className="section-title">To do ({pending.length})</p>
            <div className="task-grid two-cols" style={{ marginBottom: "1.5rem" }}>
              {pending.length === 0 ? (
                <p className="empty-state">No open tasks. You are all caught up.</p>
              ) : (
                pending.map((t) => (
                  <div key={t._id} className="task-item">
                    <h3>{t.title}</h3>
                    <p>{t.description || "—"}</p>
                    <span className="badge badge-pending">pending</span>
                    <div style={{ marginTop: "0.75rem" }}>
                      <button
                        type="button"
                        className="btn btn-success"
                        disabled={actionId === t._id}
                        onClick={() => markComplete(t._id)}
                      >
                        {actionId === t._id ? "Saving…" : "Mark completed"}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <p className="section-title">Completed ({done.length})</p>
            <div className="task-grid two-cols">
              {done.length === 0 ? (
                <p className="empty-state">No completed tasks yet.</p>
              ) : (
                done.map((t) => (
                  <div key={t._id} className="task-item">
                    <h3>{t.title}</h3>
                    <p>{t.description || "—"}</p>
                    <span className="badge badge-done">completed</span>
                    {t.completedAt && (
                      <div className="meta">
                        Completed: {new Date(t.completedAt).toLocaleString()}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
