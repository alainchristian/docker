import React, { useEffect, useState } from "react";

// Note: this runs in the BROWSER, not inside a container, so it must
// reach the backend via the port published on the host: localhost:5000
const API_URL = "http://localhost:5000/api";

function LoginForm({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
      } else {
        onLogin(data.user);
      }
    } catch {
      setError("Could not reach the backend. Is docker-compose up and running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Docker Demo: React + Postgres</h1>
        <p style={styles.subtitle}>Sign in to manage your todos.</p>

        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={handleSubmit} style={styles.loginForm}>
          <label style={styles.fieldLabel}>Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="demo"
            autoComplete="username"
            style={styles.input}
          />
          <label style={styles.fieldLabel}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            style={styles.input}
          />
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p style={styles.hint}>Demo credentials: <strong>demo</strong> / <strong>password123</strong></p>
      </div>
    </div>
  );
}

function TodoApp({ user, onLogout }) {
  const [todos, setTodos] = useState([]);
  const [task, setTask] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTodos = async () => {
    try {
      setError(null);
      const res = await fetch(`${API_URL}/todos`);
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setTodos(data);
    } catch {
      setError("Could not reach the backend. Is docker-compose up and running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const addTodo = async (e) => {
    e.preventDefault();
    if (!task.trim()) return;
    const res = await fetch(`${API_URL}/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task }),
    });
    const newTodo = await res.json();
    setTodos([...todos, newTodo]);
    setTask("");
  };

  const toggleTodo = async (todo) => {
    const res = await fetch(`${API_URL}/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !todo.done }),
    });
    const updated = await res.json();
    setTodos(todos.map((t) => (t.id === updated.id ? updated : t)));
  };

  const deleteTodo = async (id) => {
    await fetch(`${API_URL}/todos/${id}`, { method: "DELETE" });
    setTodos(todos.filter((t) => t.id !== id));
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Docker Demo: React + Postgres</h1>
          <button onClick={onLogout} style={styles.logoutButton}>
            Sign out ({user.username})
          </button>
        </div>
        <p style={styles.subtitle}>
          Frontend (React) → Backend (Express) → Database (PostgreSQL), each in its own container.
        </p>

        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={addTodo} style={styles.form}>
          <input
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Add a new task..."
            style={styles.input}
          />
          <button type="submit" style={styles.button}>Add</button>
        </form>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <ul style={styles.list}>
            {todos.map((todo) => (
              <li key={todo.id} style={styles.listItem}>
                <label style={styles.label}>
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => toggleTodo(todo)}
                  />
                  <span
                    style={{
                      ...styles.taskText,
                      textDecoration: todo.done ? "line-through" : "none",
                      opacity: todo.done ? 0.5 : 1,
                    }}
                  >
                    {todo.task}
                  </span>
                </label>
                <button onClick={() => deleteTodo(todo.id)} style={styles.deleteButton}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return <LoginForm onLogin={setUser} />;
  }

  return <TodoApp user={user} onLogout={() => setUser(null)} />;
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    paddingTop: "60px",
    background: "#f0f2f5",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    background: "#fff",
    padding: "32px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
    width: "420px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "4px",
  },
  title: { margin: 0, fontSize: "22px", color: "#1A2332" },
  subtitle: { fontSize: "13px", color: "#666", marginBottom: "20px" },
  error: { color: "#c0392b", fontSize: "13px" },
  hint: { fontSize: "12px", color: "#888", marginTop: "16px", textAlign: "center" },
  loginForm: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  fieldLabel: { fontSize: "13px", fontWeight: "bold", color: "#333" },
  form: { display: "flex", gap: "8px", marginBottom: "16px" },
  input: {
    flex: 1,
    padding: "8px 10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },
  button: {
    padding: "8px 14px",
    borderRadius: "6px",
    border: "none",
    background: "#3D6B99",
    color: "#fff",
    cursor: "pointer",
  },
  logoutButton: {
    padding: "4px 10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    background: "none",
    color: "#666",
    cursor: "pointer",
    fontSize: "12px",
    whiteSpace: "nowrap",
  },
  list: { listStyle: "none", padding: 0, margin: 0 },
  listItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 0",
    borderBottom: "1px solid #eee",
  },
  label: { display: "flex", alignItems: "center", gap: "10px" },
  taskText: { fontSize: "14px" },
  deleteButton: {
    border: "none",
    background: "none",
    color: "#c0392b",
    cursor: "pointer",
    fontSize: "14px",
  },
};

export default App;
