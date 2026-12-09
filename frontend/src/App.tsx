import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "./api";
import type { Task, User } from "./api";
import "./App.css";

export function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("taskflow_token")
  );
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("taskflow_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    api
      .getTasks(token)
      .then(setTasks)
      .catch((err: Error) => {
        setError(err.message);
        if (err.message.toLowerCase().includes("token")) {
          handleLogout();
        }
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleAuth = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = isRegister
        ? await api.register(name, email, password)
        : await api.login(email, password);

      localStorage.setItem("taskflow_token", res.token);
      localStorage.setItem("taskflow_user", JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de autenticación");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");
    setToken(null);
    setUser(null);
    setTasks([]);
  };

  const handleCreateTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !title.trim()) return;
    setError("");
    try {
      const newTask = await api.createTask(token, { title, description });
      setTasks((prev) => [newTask, ...prev]);
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear tarea");
    }
  };

  const handleToggle = async (task: Task) => {
    if (!token) return;
    const nextStatus = task.status === "pending" ? "completed" : "pending";
    try {
      const updated = await api.toggleTaskStatus(token, task._id, nextStatus);
      setTasks((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar");
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    try {
      await api.deleteTask(token, id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar");
    }
  };

  if (!token) {
    return (
      <main className="container auth-container">
        <div className="card">
          <h1>TaskFlow</h1>
          <p className="subtitle">
            {isRegister ? "Crea tu cuenta" : "Inicia sesión en tu espacio"}
          </p>

          {error && <div className="alert">{error}</div>}

          <form onSubmit={handleAuth} className="form">
            {isRegister && (
              <input
                type="text"
                placeholder="Nombre completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Contraseña (mín. 6 caracteres)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
            <button type="submit" disabled={loading}>
              {loading
                ? "Procesando..."
                : isRegister
                  ? "Registrarme"
                  : "Entrar"}
            </button>
          </form>

          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister
              ? "¿Ya tienes cuenta? Inicia sesión"
              : "¿No tienes cuenta? Regístrate"}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <header className="topbar">
        <div>
          <h1>TaskFlow</h1>
          <span className="user-badge">Hola, {user?.name || user?.email}</span>
        </div>
        <button onClick={handleLogout} className="btn-secondary">
          Cerrar sesión
        </button>
      </header>

      {error && <div className="alert">{error}</div>}

      <section className="card">
        <h2>Nueva tarea</h2>
        <form onSubmit={handleCreateTask} className="form task-form">
          <input
            type="text"
            placeholder="Título de la tarea"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Descripción (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit">Agregar</button>
        </form>
      </section>

      <section className="task-list">
        {loading ? (
          <p className="empty">Cargando tareas...</p>
        ) : tasks.length === 0 ? (
          <p className="empty">No tienes tareas registradas aún.</p>
        ) : (
          tasks.map((task) => (
            <article
              key={task._id}
              className={`task-item ${task.status === "completed" ? "completed" : ""
                }`}
            >
              <div className="task-info">
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
                <small>
                  Estado:{" "}
                  {task.status === "completed" ? "Completada" : "Pendiente"}
                </small>
              </div>
              <div className="task-actions">
                <button
                  onClick={() => handleToggle(task)}
                  className="btn-secondary"
                >
                  {task.status === "pending" ? "Completar" : "Reabrir"}
                </button>
                <button
                  onClick={() => handleDelete(task._id)}
                  className="btn-danger"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}

export default App;