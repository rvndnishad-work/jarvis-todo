"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";

interface Subtask {
  id: string;
  text: string;
  done: boolean;
}

interface Todo {
  id: string;
  text: string;
  done: boolean;
  priority: "low" | "medium" | "high";
  category: string;
  subtasks: Subtask[];
  createdAt: number;
}

const CATEGORIES = ["Inbox", "Work", "Personal", "Health", "Ideas"];

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [selectedCategory, setSelectedCategory] = useState("Inbox");
  const [selectedTodoId, setSelectedTodoId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("jarvis-todos-v3");
    if (saved) setTodos(JSON.parse(saved));
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) localStorage.setItem("jarvis-todos-v3", JSON.stringify(todos));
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
        category: selectedCategory,
        subtasks: [],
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

  const addSubtask = (todoId: string, text: string) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === todoId
          ? {
              ...t,
              subtasks: [
                ...t.subtasks,
                { id: crypto.randomUUID(), text, done: false },
              ],
            }
          : t
      )
    );
  };

  const remove = (id: string) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const clearDone = () => setTodos((prev) => prev.filter((t) => !t.done));

  const filtered = todos.filter((t) => {
    const categoryMatch = t.category === selectedCategory;
    const filterMatch =
      filter === "all" ? true : filter === "active" ? !t.done : t.done;
    return categoryMatch && filterMatch;
  });

  const selectedTodo = todos.find((t) => t.id === selectedTodoId);
  const doneCount = todos.filter((t) => t.done).length;
  const remaining = todos.filter((t) => t.category === selectedCategory && !t.done).length;
  const progress = todos.length > 0 ? (doneCount / todos.length) * 100 : 0;

  if (!mounted) return null;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 p-6 hidden lg:block bg-white dark:bg-zinc-900/50">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-6">
            Categories
          </h3>
          <nav className="space-y-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                {cat}
                <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded-full text-zinc-500">
                  {todos.filter((t) => t.category === cat).length}
                </span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Feed */}
        <main className="flex-1 overflow-y-auto px-4 py-12">
          <div className="max-w-2xl mx-auto">
            <header className="mb-10 flex justify-between items-end">
              <div>
                <p className="text-blue-600 dark:text-blue-400 font-medium text-xs mb-1 uppercase tracking-wider">
                  {today}
                </p>
                <h2 className="text-3xl font-bold text-zinc-800 dark:text-zinc-200 tracking-tight">
                  {selectedCategory}
                </h2>
                <p className="text-zinc-500 mt-1 text-sm">
                  {remaining} task{remaining !== 1 ? "s" : ""} remaining
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">
                  {Math.round(progress)}%
                </span>
                <p className="text-zinc-500 text-xs uppercase tracking-tighter">
                  Total Progress
                </p>
              </div>
            </header>

            <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full mb-10 overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-700 ease-in-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTodo()}
                placeholder={`Add a task to ${selectedCategory}...`}
                className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
                autoFocus
              />
              <button
                onClick={addTodo}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-500/20 active:scale-95"
              >
                Add
              </button>
            </div>

            <div className="flex gap-1 mb-6 bg-zinc-100 dark:bg-zinc-900 rounded-xl p-1 w-fit">
              {(["all", "active", "done"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all capitalize ${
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
                  onClick={() => setSelectedTodoId(todo.id)}
                  className={`group flex items-center gap-3 bg-white dark:bg-zinc-900 border rounded-xl px-4 py-3.5 transition-all cursor-pointer shadow-sm ${
                    selectedTodoId === todo.id
                      ? "border-blue-500 ring-2 ring-blue-500/10"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                  }`}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggle(todo.id);
                    }}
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
                    <div className="flex-1 min-w-0">
                      <p
                        onDoubleClick={() => !todo.done && startEdit(todo)}
                        className={`text-sm truncate transition-all ${
                          todo.done
                            ? "line-through text-zinc-400 dark:text-zinc-600"
                            : "text-zinc-700 dark:text-zinc-200 font-medium"
                        }`}
                      >
                        {todo.text}
                      </p>
                      {todo.subtasks.length > 0 && (
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          {todo.subtasks.filter((s) => s.done).length} of{" "}
                          {todo.subtasks.length} subtasks
                        </p>
                      )}
                    </div>
                  )}

                  <div
                    className={`w-1 h-6 rounded-full ${
                      todo.priority === "high"
                        ? "bg-red-500"
                        : todo.priority === "medium"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                  />

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      remove(todo.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-zinc-400 hover:text-red-500 transition-all"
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
                <div className="w-16 h-16 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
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
                  Enjoy your productive day in {selectedCategory}.
                </p>
              </div>
            )}
          </div>
        </main>

        {/* Detail Panel */}
        <aside
          className={`w-80 border-l border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900/80 backdrop-blur-xl transition-all duration-300 ${
            selectedTodoId ? "translate-x-0" : "translate-x-full lg:hidden"
          }`}
        >
          {selectedTodo ? (
            <div className="space-y-8">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100">
                  Task Details
                </h3>
                <button
                  onClick={() => setSelectedTodoId(null)}
                  className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">
                  Status
                </p>
                <button
                  onClick={() => toggle(selectedTodo.id)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                    selectedTodo.done
                      ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30"
                      : "bg-blue-100 text-blue-600 dark:bg-blue-900/30"
                  }`}
                >
                  {selectedTodo.done ? "Completed" : "In Progress"}
                </button>
              </div>

              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">
                  Priority
                </p>
                <button
                  onClick={() => cyclePriority(selectedTodo.id)}
                  className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full text-xs font-medium capitalize"
                >
                  {selectedTodo.priority}
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Subtasks
                  </p>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                  {selectedTodo.subtasks.map((sub) => (
                    <div key={sub.id} className="flex items-center gap-2 group">
                      <input
                        type="checkbox"
                        checked={sub.done}
                        onChange={() => {
                          setTodos((prev) =>
                            prev.map((t) =>
                              t.id === selectedTodo.id
                                ? {
                                    ...t,
                                    subtasks: t.subtasks.map((s) =>
                                      s.id === sub.id
                                        ? { ...s, done: !s.done }
                                        : s
                                    ),
                                  }
                                : t
                            )
                          );
                        }}
                        className="w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span
                        className={`text-xs ${
                          sub.done ? "line-through text-zinc-400" : ""
                        }`}
                      >
                        {sub.text}
                      </span>
                    </div>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Add a subtask..."
                  className="mt-4 w-full bg-transparent border-b border-zinc-200 dark:border-zinc-800 py-1 text-xs focus:outline-none focus:border-blue-500 transition-all"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const text = (e.target as HTMLInputElement).value.trim();
                      if (text) {
                        addSubtask(selectedTodo.id, text);
                        (e.target as HTMLInputElement).value = "";
                      }
                    }
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center text-zinc-400">
              <p className="text-xs uppercase tracking-widest px-10">
                Select a task to view details
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
