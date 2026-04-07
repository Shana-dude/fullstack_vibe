import { useEffect, useState } from "react";
import Layout from "../components/Layout.jsx";
import { apiFetch } from "../api.js";
import "../App.css";

function TaskCard({ task }) {
  const worker = task.assignedTo;
  const name = worker?.name || "Unknown";
  const email = worker?.email || "";
  return (
    <div className="task-item">
      <h3>{task.title}</h3>
      <p>{task.description || "—"}</p>
      <span className={`badge ${task.status === "completed" ? "badge-done" : "badge-pending"}`}>
        {task.status}
      </span>
      <div className="meta">
        Assigned to: <strong>{name}</strong> ({email})
        {task.status === "completed" && task.completedAt && (
          <>
            <br />
            Completed: {new Date(task.completedAt).toLocaleString()}
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [createMsg, setCreateMsg] = useState("");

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

  async function handleCreate(e) {
    e.preventDefault();
    setCreateMsg("");
    try {
      await apiFetch("/api/tasks/create", {
        method: "POST",
        body: JSON.stringify({ title, description, assignedTo }),
      });
      setTitle("");
      setDescription("");
      setAssignedTo("");
      setCreateMsg("Task created.");
      await loadTasks();
    } catch (err) {
      setCreateMsg(err.message);
    }
  }

  const pending = tasks.filter((t) => t.status === "pending");
  const completed = tasks.filter((t) => t.status === "completed");

  return (
    <Layout title="Admin dashboard">
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2>Create task</h2>
        {createMsg && (
          <p style={{ color: createMsg.includes("created") ? "var(--success)" : "#b91c1c" }}>
            {createMsg}
          </p>
        )}
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label htmlFor="t-title">Title</label>
            <input
              id="t-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="t-desc">Description</label>
            <textarea
              id="t-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="t-assign">Assign to worker (email or ID)</label>
            <input
              id="t-assign"
              placeholder="user@gmail.com"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Create task
          </button>
        </form>
      </div>

      <div className="card">
        <h2>All tasks</h2>
        {loading && <p>Loading…</p>}
        {error && <div className="error-msg">{error}</div>}
        {!loading && !error && (
          <>
            <p className="section-title">Pending ({pending.length})</p>
            <div className="task-grid" style={{ marginBottom: "1.5rem" }}>
              {pending.length === 0 ? (
                <p className="empty-state">No pending tasks.</p>
              ) : (
                pending.map((t) => <TaskCard key={t._id} task={t} />)
              )}
            </div>
            <p className="section-title">Completed ({completed.length})</p>
            <div className="task-grid">
              {completed.length === 0 ? (
                <p className="empty-state">No completed tasks yet.</p>
              ) : (
                completed.map((t) => <TaskCard key={t._id} task={t} />)
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
