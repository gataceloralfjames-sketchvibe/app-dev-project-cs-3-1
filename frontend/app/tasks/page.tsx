"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest, ApiError, type ApiTask, type ApiUser, type TaskPriority } from "../lib/api";

type Task = {
  id: number;
  title: string;
  completed: boolean;
  createdAt: number;
  priority: TaskPriority;
  dueDate: string | null;
};

type Filter = "all" | "open" | "completed";

type TaskSuggestion = {
  id: string;
  title: string;
  priority: TaskPriority;
  dueDate: string;
};

export default function TaskMatePage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [message, setMessage] = useState("");
  const [goal, setGoal] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [suggestions, setSuggestions] = useState<TaskSuggestion[]>([]);
  const [planning, setPlanning] = useState(false);
  const [addingSuggestionId, setAddingSuggestionId] = useState<string | null>(null);
  const [plannerMessage, setPlannerMessage] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ user: ApiUser }>("user")
      .then(() => {
        if (active) setAuthenticated(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login");
        } else {
          setMessage("Unable to verify your sign-in. Please try again.");
          setLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!authenticated) return;

    let active = true;

    async function loadTasks() {
      try {
        const serverTasks = await apiRequest<ApiTask[]>("tasks");
        if (active) {
          setTasks(serverTasks.map((task) => ({
            id: task.id,
            title: task.title,
            completed: task.completed,
            createdAt: new Date(task.created_at).getTime(),
            priority: task.priority,
            dueDate: task.due_date,
          })));
        }
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login");
        } else {
          setMessage(error instanceof Error ? error.message : "Could not load tasks.");
        }
      } finally {
        if (active) setLoaded(true);
      }
    }

    void loadTasks();
    return () => {
      active = false;
    };
  }, [authenticated, router]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const openCount = tasks.length - completedCount;

  const visibleTasks = tasks.filter((task) => {
    if (filter === "open") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  function reportRequestError(error: unknown): void {
    if (error instanceof ApiError && error.status === 401) {
      router.replace("/login");
      return;
    }

    setMessage(error instanceof Error ? error.message : "The request could not be completed.");
  }

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    try {
      const savedTask = await apiRequest<ApiTask>("tasks", {
        method: "POST",
        body: JSON.stringify({ title: cleanTitle }),
      });
      setTasks((current) => [{
        id: savedTask.id,
        title: savedTask.title,
        completed: savedTask.completed,
        createdAt: new Date(savedTask.created_at).getTime(),
        priority: savedTask.priority,
        dueDate: savedTask.due_date,
      }, ...current]);
      setTitle("");
    } catch (error) {
      reportRequestError(error);
    }
  }

  async function createPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPlanning(true);
    setPlannerMessage("");
    setSuggestions([]);

    try {
      const result = await apiRequest<{
        suggestions: Array<{ title: string; priority: TaskPriority; due_date: string | null }>;
      }>("ai/plan", {
        method: "POST",
        body: JSON.stringify({ goal: goal.trim(), target_date: targetDate || null }),
      });

      setSuggestions(result.suggestions.map((suggestion) => ({
        id: crypto.randomUUID(),
        title: suggestion.title,
        priority: suggestion.priority,
        dueDate: suggestion.due_date ?? "",
      })));
      setPlannerMessage("Review and edit suggestions before adding them to your tasks.");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
      } else {
        setPlannerMessage(error instanceof Error ? error.message : "Could not create a plan.");
      }
    } finally {
      setPlanning(false);
    }
  }

  function updateSuggestion(id: string, updates: Partial<Omit<TaskSuggestion, "id">>) {
    setSuggestions((current) => current.map((suggestion) =>
      suggestion.id === id ? { ...suggestion, ...updates } : suggestion,
    ));
  }

  async function addSuggestion(suggestion: TaskSuggestion) {
    const cleanTitle = suggestion.title.trim();
    if (!cleanTitle || addingSuggestionId) return;

    setAddingSuggestionId(suggestion.id);
    setPlannerMessage("");
    try {
      const savedTask = await apiRequest<ApiTask>("tasks", {
        method: "POST",
        body: JSON.stringify({
          title: cleanTitle,
          priority: suggestion.priority,
          due_date: suggestion.dueDate || null,
        }),
      });
      setTasks((current) => [{
        id: savedTask.id,
        title: savedTask.title,
        completed: savedTask.completed,
        createdAt: new Date(savedTask.created_at).getTime(),
        priority: savedTask.priority,
        dueDate: savedTask.due_date,
      }, ...current]);
      setSuggestions((current) => current.filter((item) => item.id !== suggestion.id));
      setPlannerMessage("Task added.");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
      } else {
        setPlannerMessage(error instanceof Error ? error.message : "Could not add this task.");
      }
    } finally {
      setAddingSuggestionId(null);
    }
  }

  async function toggleTask(id: number) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    try {
      const updatedTask = await apiRequest<ApiTask>(`tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ completed: !task.completed }),
      });
      setTasks((current) =>
        current.map((item) => item.id === id ? { ...item, completed: updatedTask.completed } : item),
      );
    } catch (error) {
      reportRequestError(error);
    }
  }

  async function deleteTask(id: number) {
    try {
      await apiRequest<void>(`tasks/${id}`, { method: "DELETE" });
      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (error) {
      reportRequestError(error);
    }
  }

  function beginEdit(task: Task) {
    setEditingId(task.id);
    setEditingTitle(task.title);
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>, id: number) {
    event.preventDefault();
    const cleanTitle = editingTitle.trim();
    if (!cleanTitle) return;

    try {
      const updatedTask = await apiRequest<ApiTask>(`tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ title: cleanTitle }),
      });
      setTasks((current) =>
        current.map((task) => task.id === id ? { ...task, title: updatedTask.title } : task),
      );
      setEditingId(null);
      setEditingTitle("");
    } catch (error) {
      reportRequestError(error);
    }
  }

  if (!authenticated) {
    return message ? <main className="task-page"><p className="auth-message" role="alert">{message}</p></main> : null;
  }

  return (
    <main className="task-page">
      <section className="task-layout" aria-label="Task manager">
        <aside className="sidebar">
          <div>
            <p className="sidebar-label">Workspace</p>
            <button className={`sidebar-item ${filter === "all" ? "active" : ""}`} type="button" onClick={() => setFilter("all")}>
              <span className="sidebar-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><path d="M8 6h11M8 12h11M8 18h11M5 6h.01M5 12h.01M5 18h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </span>
              <span>All Tasks</span>
              <span className="count-badge">{tasks.length}</span>
            </button>
            <button className={`sidebar-item ${filter === "open" ? "active" : ""}`} type="button" onClick={() => setFilter("open")}>
              <span className="sidebar-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" /><path d="M12 8v4l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </span>
              <span>In Progress</span>
              <span className="count-badge">{openCount}</span>
            </button>
            <button className={`sidebar-item ${filter === "completed" ? "active" : ""}`} type="button" onClick={() => setFilter("completed")}>
              <span className="sidebar-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" /><path d="M8.5 12l2.2 2.2 4.8-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
              <span>Completed</span>
              <span className="count-badge">{completedCount}</span>
            </button>
          </div>
          <div className="progress-card">
            <div className="progress-heading">
              <span>Today&apos;s Progress</span>
              <strong>{tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0}%</strong>
            </div>
            <div className="progress-track"><span style={{ width: `${tasks.length ? (completedCount / tasks.length) * 100 : 0}%` }} /></div>
          </div>
        </aside>

        <section className="task-content">
          <div className="task-heading">
            <div>
              <p className="eyebrow">My workspace</p>
              <h1>{filter === "all" ? "All Tasks" : filter === "open" ? "In Progress" : "Completed"}</h1>
            </div>
            <div className="task-summary" aria-label="Task counts">
              <div><strong>{tasks.length}</strong><span>Total</span></div>
              <div><strong>{completedCount}</strong><span>Completed</span></div>
            </div>
          </div>

          <section className="ai-planner" aria-labelledby="ai-planner-title">
            <div className="ai-planner-heading">
              <div>
                <p className="eyebrow">Gemini AI</p>
                <h2 id="ai-planner-title">Plan a goal</h2>
              </div>
            </div>
            <form className="ai-planner-form" onSubmit={createPlan}>
              <label htmlFor="goal">What do you want to accomplish?</label>
              <textarea
                id="goal"
                value={goal}
                onChange={(event) => setGoal(event.target.value)}
                placeholder="For example: Prepare for my biology exam"
                maxLength={500}
                minLength={5}
                required
                rows={3}
              />
              <div className="ai-planner-actions">
                <label htmlFor="target-date">Target date (optional)</label>
                <input
                  id="target-date"
                  type="date"
                  value={targetDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(event) => setTargetDate(event.target.value)}
                />
                <button className="primary-button" type="submit" disabled={planning || goal.trim().length < 5}>
                  {planning ? "Planning..." : "Suggest tasks"}
                </button>
              </div>
            </form>
            <p className="ai-privacy-note">Your goal is sent to Google Gemini to generate suggestions. Suggestions are not saved unless you add them.</p>
            {plannerMessage && <p className="auth-message" role="status">{plannerMessage}</p>}
            {suggestions.length > 0 && (
              <div className="suggestion-list" aria-label="Review AI suggestions">
                {suggestions.map((suggestion) => (
                  <article className="suggestion-card" key={suggestion.id}>
                    <label className="suggestion-title-label" htmlFor={`suggestion-title-${suggestion.id}`}>Task title</label>
                    <input
                      id={`suggestion-title-${suggestion.id}`}
                      value={suggestion.title}
                      onChange={(event) => updateSuggestion(suggestion.id, { title: event.target.value })}
                      maxLength={120}
                    />
                    <div className="suggestion-fields">
                      <label>
                        Priority
                        <select
                          value={suggestion.priority}
                          onChange={(event) => {
                            const value = event.target.value;
                            if (value === "low" || value === "medium" || value === "high") {
                              updateSuggestion(suggestion.id, { priority: value });
                            }
                          }}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </label>
                      <label>
                        Due date
                        <input
                          type="date"
                          value={suggestion.dueDate}
                          min={new Date().toISOString().slice(0, 10)}
                          onChange={(event) => updateSuggestion(suggestion.id, { dueDate: event.target.value })}
                        />
                      </label>
                      <button
                        type="button"
                        className="save-button"
                        disabled={!suggestion.title.trim() || addingSuggestionId !== null}
                        onClick={() => void addSuggestion(suggestion)}
                      >
                        {addingSuggestionId === suggestion.id ? "Adding..." : "Add task"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <form className="task-form" onSubmit={addTask}>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs to be done?"
              aria-label="New task"
              maxLength={120}
            />
            <button type="submit" className="primary-button" disabled={!title.trim()}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
              Add Task
            </button>
          </form>
          {message && <p className="auth-message" role="alert">{message}</p>}

          <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
            {(["all", "open", "completed"] as Filter[]).map((option) => (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={filter === option}
                className={filter === option ? "selected" : ""}
                onClick={() => setFilter(option)}
              >
                {option === "all" ? "All" : option === "open" ? "Open" : "Completed"}
              </button>
            ))}
          </div>

          <div className="task-list" aria-live="polite">
            {!loaded ? (
              <div className="empty-state"><p>Loading tasks...</p></div>
            ) : visibleTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M8 7h8M8 12h8M8 17h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><rect x="3.5" y="3.5" width="17" height="17" rx="4" stroke="currentColor" strokeWidth="1.8" /></svg>
                </div>
                <h2>{filter === "completed" ? "No completed tasks yet" : filter === "open" ? "Nothing left in progress" : "No tasks yet"}</h2>
                <p>{filter === "all" ? "Add your first task above to get started." : "Tasks will appear here when they match this view."}</p>
              </div>
            ) : (
              visibleTasks.map((task) => (
                <article className={`task-item ${task.completed ? "completed" : ""}`} key={task.id}>
                  <button
                    type="button"
                    className="task-check"
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.completed ? `Mark ${task.title} as open` : `Mark ${task.title} as completed`}
                  >
                    {task.completed && <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 10l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                  </button>

                  {editingId === task.id ? (
                    <form className="edit-form" onSubmit={(event) => saveEdit(event, task.id)}>
                      <input
                        autoFocus
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                        aria-label="Edit task title"
                        maxLength={120}
                      />
                      <button type="submit" className="save-button">Save</button>
                      <button type="button" className="cancel-button" onClick={() => setEditingId(null)}>Cancel</button>
                    </form>
                  ) : (
                    <>
                      <div className="task-copy">
                        <span className="task-title">{task.title}</span>
                        <div className="task-meta">
                          <span className={`priority-badge priority-${task.priority}`}>{task.priority} priority</span>
                          {task.dueDate && <span>Due {task.dueDate}</span>}
                        </div>
                      </div>
                      <div className="task-actions">
                        <button type="button" className="icon-button" onClick={() => beginEdit(task)} aria-label={`Edit ${task.title}`}>
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13.5 6.5l4 4M4.5 19.5l4.2-.8 9.8-9.8a2.8 2.8 0 00-4-4l-9.8 9.8-.8 4.2-.8.8z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                        <button type="button" className="icon-button delete" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}>
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7.5 7l.7 13h7.6l.7-13M10 10v7M14 10v7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      </section>
    </main>
  );
}