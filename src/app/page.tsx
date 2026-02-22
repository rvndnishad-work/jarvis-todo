"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";

interface Todo {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [mounted, setMounted] = useState(false);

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
      { id: crypto.randomUUID(), text, done: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
  };

  const toggle = (id: string) =>
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );

  const remove = (id: string) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const clearDone = () => setTodos((prev) => prev.filter((t) => !t.done));

  const filtered = todos.filter((t) =>
    filter === "all" ? true : filter === "active" ? !t.done : t.done
  );

  const remaining = todos.filter((t) => !t.done).length;

  if (!mounted) return null;

  return (
    <>
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-12">
        <header className="mb-10">
          <h2 className="text-2xl font-semibold text-zinc-800 dark:text-zinc-200">
            Tasks
          </h2>
          <p className="text-zinc-500 mt-1 text-sm">
            {remaining} task{remaining !== 1 ? "s" : ""} remaining
          </p>
        </header>

        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="What needs to be done?"
            className="flex-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-zinc-400 dark:placeholder:text-zinc-600 text-zinc-900 dark:text-zinc-100"
            autoFocus
          />
          <button
            onClick={addTodo}
            className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-3 rounded-lg text-sm font-medium transition-colors"
          >
            Add
          </button>
        </div>

        <div className="flex gap-1 mb-4 bg-zinc-100 dark:bg-zinc-900 rounded-lg p-1">
          {(["all", "active", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors capitalize ${
                filter === f
                  ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <ul className="space-y-2">
          {filtered.map((todo) => (
            <li
              key={todo.id}
              className="group flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700 shadow-sm"
            >
              <button
                onClick={() => toggle(todo.id)}
                className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                  todo.done
                    ? "bg-blue-600 border-blue-600"
                    : "border-zinc-300 dark:border-zinc-600 hover:border-blue-500"
                }`}
              >
                {todo.done && (
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>
              <span
                className={`flex-1 text-sm transition-colors ${
                  todo.done ? "line-through text-zinc-400 dark:text-zinc-600" : "text-zinc-700 dark:text-zinc-200"
                }`}
              >
                {todo.text}
              </span>
              <button
                onClick={() => remove(todo.id)}
                className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-red-500 transition-all text-lg"
              >
                ×
              </button>
            </li>
          ))}
        </ul>

        {filtered.length === 0 && (
          <p className="text-center text-zinc-500 text-sm py-12">
            {filter === "all"
              ? "No tasks yet. Add one above."
              : filter === "active"
              ? "All tasks completed."
              : "No completed tasks."}
          </p>
        )}

        {todos.some((t) => t.done) && (
          <button
            onClick={clearDone}
            className="mt-4 w-full text-xs text-zinc-500 hover:text-red-500 transition-colors py-2"
          >
            Clear completed
          </button>
        )}

        <footer className="mt-16 text-center text-zinc-400 dark:text-zinc-700 text-xs">
          Built by Jarvis • Data stored locally
        </footer>
      </main>
    </>
  );
}
