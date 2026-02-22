"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";

interface Todo {
  id: string;
  text: string;
  done: boolean;
  priority: "low" | "medium" | "high";
  createdAt: number;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [mounted, setMounted] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("jarvis-todos");
    if (saved) setTodos(JSON.parse(saved));
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) localStorage.setItem("jarvis-todos", JSON.stringify(todos));
  }, [todos, mounted]);

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text,
        done: false,
        priority: "medium",
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setInput("");
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = () => {
    if (!editingId) return;
    setTodos((prev) =>
      prev.map((t) => (t.id === editingId ? { ...t, text: editText } : t))
    );
    setEditingId(null);
  };

  const toggle = (id: string) =>
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );

  const cyclePriority = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const next: Todo["priority"] =
          t.priority === "low"
            ? "medium"
            : t.priority === "medium"
            ? "high"
            : "low";
        return { ...t, priority: next };
      })
    );
  };

  const remove = (id: string) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const clearDone = () => setTodos((prev) => prev.filter((t) => !t.done));

  const filtered = todos.filter((t) =>
    filter === "all" ? true : filter === "active" ? !t.done : t.done
  );

  const doneCount = todos.filter((t) => t.done).length;
  const remaining = todos.length - doneCount;
  const progress = todos.length > 0 ? (doneCount / todos.length) * 100 : 0;

  if (!mounted) return null;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-12">
        <header className="mb-10 flex justify-between items-end">
          <div>
            <p className="text-blue-600 dark:text-blue-400 font-medium text-xs mb-1 uppercase tracking-wider">
              {today}
            </p>
            <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">
              My Tasks
            </h2>
            <p className="text-zinc-500 mt-1 text-sm">
              {remaining} task{remaining !== 1 ? "s" : ""} remaining
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">
              {Math.round(progress)}%
            </span>
            <p className="text-zinc-500 text-xs uppercase tracking-tighter">Done</p>
          </div>
        </header>

        <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full mb-10 overflow-hidden">
          <div
            className="bg-blue-600 h-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="Add a new task..."
            className="flex-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-600 text-zinc-900 dark:text-zinc-100"
            autoFocus
          />
          <button
            onClick={addTodo}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-500/20 active:scale-95"
          >
            Add
          </button>
        </div>

        <div className="flex gap-1 mb-6 bg-zinc-100 dark:bg-zinc-900 rounded-xl p-1">
          {(["all", "active", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all capitalize ${
                filter === f
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <ul className="space-y-3">
          {filtered.map((todo) => (
            <li
              key={todo.id}
              className="group flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3.5 transition-all hover:border-zinc-300 dark:hover:border-zinc-700 shadow-sm"
            >
              <button
                onClick={() => toggle(todo.id)}
                className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                  todo.done
                    ? "bg-blue-600 border-blue-600"
                    : "border-zinc-300 dark:border-zinc-700 hover:border-blue-500"
                }`}
              >
                {todo.done && (
                  <svg
                    className="w-3.5 h-3.5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={4}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>

              {editingId === todo.id ? (
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onBlur={saveEdit}
                  onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                  className="flex-1 bg-transparent border-none outline-none text-sm text-zinc-900 dark:text-zinc-100"
                  autoFocus
                />
              ) : (
                <span
                  onDoubleClick={() => !todo.done && startEdit(todo)}
                  className={`flex-1 text-sm transition-all cursor-text ${
                    todo.done
                      ? "line-through text-zinc-400 dark:text-zinc-600"
                      : "text-zinc-700 dark:text-zinc-200"
                  }`}
                >
                  {todo.text}
                </span>
              )}

              <button
                onClick={() => cyclePriority(todo.id)}
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter transition-all ${
                  todo.priority === "high"
                    ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                    : todo.priority === "medium"
                    ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
                    : "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                }`}
              >
                {todo.priority}
              </button>

              <button
                onClick={() => remove(todo.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 -mr-1.5 text-zinc-400 hover:text-red-500 transition-all"
                aria-label="Delete task"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </li>
          ))}
        </ul>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-zinc-900 dark:text-zinc-100 font-medium">
              {filter === "all"
                ? "All caught up!"
                : filter === "active"
                ? "No active tasks"
                : "No completed tasks"}
            </h3>
            <p className="text-zinc-500 text-sm mt-1">
              {filter === "all"
                ? "Enjoy your productive day, Master."
                : "Try checking another filter."}
            </p>
          </div>
        )}

        {todos.some((t) => t.done) && (
          <button
            onClick={clearDone}
            className="mt-8 w-full text-xs font-medium text-zinc-400 hover:text-red-500 transition-colors py-2 uppercase tracking-widest"
          >
            Clear completed
          </button>
        )}

        <footer className="mt-20 text-center text-zinc-400 dark:text-zinc-700 text-[10px] uppercase tracking-[0.2em]">
          Jarvis OS • Version 2.0
        </footer>
      </main>
    </>
  );
}
