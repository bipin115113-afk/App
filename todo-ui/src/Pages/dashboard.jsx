import { useCallback, useEffect, useMemo, useState } from "react";
import apiClient from "../api/apiClient";
import "./dashboard.css";

const emptyTask = { title: "", description: "", dueDate: "", isCompleted: false };

const toDateInput = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const formatDate = (value, includeTime = false) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) +
        (includeTime ? `, ${date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "");
};

export default function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [form, setForm] = useState(emptyTask);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [query, setQuery] = useState("");
    const [selectedTask, setSelectedTask] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);

    const loadTasks = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await apiClient.get("/tasks");
            setTasks(response.data);
        } catch {
            setError("Tasks could not be loaded. Check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(loadTasks, 0);
        return () => window.clearTimeout(timer);
    }, [loadTasks]);

    const resetForm = () => {
        setForm(emptyTask);
        setEditingId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            isCompleted: form.isCompleted,
            dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null
        };
        try {
            if (editingId) await apiClient.put(`/tasks/${editingId}`, payload);
            else await apiClient.post("/tasks", payload);
            resetForm();
            await loadTasks();
        } catch (requestError) {
            setError(requestError.response?.data?.error || "The task could not be saved.");
        }
    };

    const editTask = (task) => {
        setSelectedTask(null);
        setEditingId(task._id);
        setForm({ title: task.title || "", description: task.description || "", dueDate: toDateInput(task.dueDate), isCompleted: Boolean(task.isCompleted) });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const viewTask = async (id) => {
        setViewLoading(true);
        setError("");
        try {
            const response = await apiClient.get(`/tasks/${id}`);
            setSelectedTask(response.data);
        } catch {
            setError("The task could not be read.");
        } finally {
            setViewLoading(false);
        }
    };

    const deleteTask = async (id) => {
        if (!window.confirm("Delete this task?")) return;
        try {
            await apiClient.delete(`/tasks/${id}`);
            setTasks((current) => current.filter((task) => task._id !== id));
        } catch {
            setError("The task could not be deleted.");
        }
    };

    const toggleTask = async (task) => {
        try {
            const response = await apiClient.patch(`/tasks/${task._id}`, { isCompleted: !task.isCompleted });
            setTasks((current) => current.map((item) => item._id === task._id ? response.data : item));
        } catch {
            setError("The task could not be updated.");
        }
    };

    const visibleTasks = useMemo(() => tasks.filter((task) => {
        const matchesFilter = filter === "all" || (filter === "active" ? !task.isCompleted : task.isCompleted);
        const text = `${task.title} ${task.description || ""}`.toLowerCase();
        return matchesFilter && text.includes(query.toLowerCase());
    }), [tasks, filter, query]);

    const completed = tasks.filter((task) => task.isCompleted).length;

    return (
        <main className="todo-app">
            <div className="todo-content">
                <section className="todo-stats" aria-label="Task summary">
                    <article><span>All tasks</span><strong>{tasks.length}</strong></article>
                    <article><span>Still to do</span><strong>{tasks.length - completed}</strong></article>
                    <article><span>Completed</span><strong>{completed}</strong></article>
                </section>

                {error && <p className="todo-error" role="alert">{error}</p>}

                <div className="todo-dashboard-grid">
                    <section className="task-composer">
                        <h2>{editingId ? "Edit task" : "Create a task"}</h2>
                        <p className="composer-subtitle">Get it out of your head and onto your list.</p>
                        <form onSubmit={handleSubmit}>
                            <label className="field-label" htmlFor="task-title">Task name</label>
                            <input id="task-title" aria-label="Task title" placeholder="e.g. Plan the week" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={100} required />
                            <label className="field-label optional" htmlFor="task-description">Notes <span>- optional</span></label>
                            <textarea id="task-description" aria-label="Task description" placeholder="Add a few details..." value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={4} />
                            <label className="field-label optional" htmlFor="task-due">Due date <span>- optional</span></label>
                            <input id="task-due" className="due-input" type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} />
                            <div className="composer-actions">
                                {editingId && <button type="button" className="cancel" onClick={resetForm}>Cancel</button>}
                                <button type="submit">{editingId ? "Save task" : "Add task"}</button>
                            </div>
                        </form>
                    </section>

                    <section className="task-workspace">
                        <div className="task-panel-heading">
                            <h2>Your tasks</h2>
                            <span>{visibleTasks.length} shown</span>
                        </div>
                        <div className="task-toolbar">
                            <div className="task-filters" aria-label="Task filters">
                                {[["all", "All"], ["active", "To do"], ["completed", "Done"]].map(([value, label]) => (
                                    <button type="button" className={filter === value ? "active" : ""} onClick={() => setFilter(value)} key={value}>
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <input className="task-search" type="search" placeholder="Search tasks..." value={query} onChange={(event) => setQuery(event.target.value)} />
                        </div>

                        {loading ? (
                            <div className="task-skeletons" role="status">{[1, 2, 3].map((item) => <div className="task-skeleton" key={item}><span /><div><i /><i /></div></div>)}</div>
                        ) : visibleTasks.length === 0 ? (
                            <div className="empty-tasks"><strong>No tasks here</strong><span>{query ? "Try a different search." : "Add a task to get started."}</span></div>
                        ) : (
                            <div className="task-list">
                                {visibleTasks.map((task) => (
                                    <article className={`todo-card ${task.isCompleted ? "done" : ""}`} key={task._id}>
                                        <button type="button" className="todo-check" onClick={() => toggleTask(task)} aria-label={task.isCompleted ? "Mark active" : "Mark complete"}>
                                            {task.isCompleted ? "✓" : ""}
                                        </button>
                                        <div className="todo-card-copy">
                                            <h3>{task.title}</h3>
                                            {task.description && <p>{task.description}</p>}
                                            <div className="task-meta">
                                                <span className={`status-pill ${task.isCompleted ? "done" : ""}`}>{task.isCompleted ? "Done" : "To do"}</span>
                                                {task.dueDate && <time dateTime={task.dueDate}>Due {formatDate(task.dueDate)}</time>}
                                                {task.createdAt && <span>Added {formatDate(task.createdAt, true)}</span>}
                                            </div>
                                        </div>
                                        <div className="todo-card-actions">
                                            <button type="button" onClick={() => viewTask(task._id)} disabled={viewLoading}>View</button>
                                            <button type="button" onClick={() => editTask(task)}>Update</button>
                                            <button type="button" className="delete" onClick={() => deleteTask(task._id)}>Delete</button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>

                {selectedTask && (
                    <div className="task-modal-backdrop" role="presentation" onMouseDown={() => setSelectedTask(null)}>
                        <section className="task-detail-modal" role="dialog" aria-modal="true" aria-labelledby="task-detail-title" onMouseDown={(event) => event.stopPropagation()}>
                            <div className="task-detail-heading">
                                <h2 id="task-detail-title">Task details</h2>
                                <button type="button" aria-label="Close task details" onClick={() => setSelectedTask(null)}>×</button>
                            </div>
                            <h3>{selectedTask.title}</h3>
                            <p>{selectedTask.description || "No notes"}</p>
                            <dl>
                                <div><dt>Status</dt><dd>{selectedTask.isCompleted ? "Done" : "To do"}</dd></div>
                                <div><dt>Due date</dt><dd>{selectedTask.dueDate ? formatDate(selectedTask.dueDate) : "No due date"}</dd></div>
                                <div><dt>Created</dt><dd>{selectedTask.createdAt ? formatDate(selectedTask.createdAt, true) : "-"}</dd></div>
                                <div><dt>Updated</dt><dd>{selectedTask.updatedAt ? formatDate(selectedTask.updatedAt, true) : "-"}</dd></div>
                            </dl>
                            <div className="task-detail-actions">
                                <button type="button" onClick={() => editTask(selectedTask)}>Update task</button>
                                <button type="button" className="delete" onClick={() => { setSelectedTask(null); deleteTask(selectedTask._id); }}>Delete task</button>
                            </div>
                        </section>
                    </div>
                )}
            </div>
        </main>
    );
}
