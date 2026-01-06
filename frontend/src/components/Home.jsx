import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import ConfirmModal from "./ConfirmModel";
import Navbar from "./Navbar";
import TodoStats from "./TodoStats";
import TodoChart from "./TodoStatsChart";
import UserProfile from "./UserProfile";

function Home() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newTodo, setNewTodo] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [editingDeadline, setEditingDeadline] = useState("");
  const [user, setUser] = useState(null);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();

  // Fetch todos
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/todo/fetch");

        const sortedTodos = data.todos.sort((a, b) => {
          // Incomplete todos first
          if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
          }
          // Newest first within same group
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

        setTodos(sortedTodos);
      } catch {
        toast.error("Failed to fetch todos");
      } finally {
        setLoading(false);
      }
    };

    fetchTodos();
  }, []);

  // Fetch user info
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await api.get("/user/userInfo");
        setUser(data.user);
      } catch {
        toast.error("Failed to fetch user info");
      }
    };
    fetchUser();
  }, []);

  // Create todo
  const todoCreate = async () => {
    if (!newTodo.trim()) return;
    try {
      const { data } = await api.post("/todo/create", {
        text: newTodo,
        completed: false,
        deadline: newDeadline || null,
      });
      setTodos((prev) => [data.newTodo, ...prev]);
      setNewTodo("");
      setNewDeadline("");
    } catch {
      toast.error("Failed to create todo");
    }
  };
  const todoStatus = async (id) => {
    try {
      // Find the todo
      const todo = todos.find((t) => t._id === id);

      // Optimistically update UI
      const updatedTodos = todos
        .map((t) => (t._id === id ? { ...t, completed: !t.completed } : t))
        .sort((a, b) => {
          // Incomplete first
          if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
          }
          // Newest first within same group
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

      setTodos(updatedTodos);

      // Send update to backend
      await api.put(`/todo/update/${id}`, {
        ...todo,
        completed: !todo.completed,
      });
    } catch {
      toast.error("Failed to update todo");
    }
  };

  // Delete
  const todoDelete = async (id) => {
    try {
      await api.delete(`/todo/delete/${id}`);
      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch {
      toast.error("Failed to delete todo");
    }
  };

  // Edit
  const startEdit = (todo) => {
    setEditingTodoId(todo._id);
    setEditingText(todo.text);
    setEditingDeadline(todo.deadline ? todo.deadline.split("T")[0] : "");
  };

  const saveEdit = async (id) => {
    if (!editingText.trim()) return;
    try {
      const { data } = await api.put(`/todo/update/${id}`, {
        text: editingText,
        deadline: editingDeadline || null,
      });
      setTodos((prev) => prev.map((t) => (t._id === id ? data.todo : t)));
      setEditingTodoId(null);
      setEditingText("");
      setEditingDeadline("");
    } catch {
      toast.error("Failed to edit todo");
    }
  };
  // updateUsename
  const saveUsername = async () => {
    try {
      const { data } = await api.put("/user/username", {
        username: newUsername,
      });
      setUser(data.user);
      setIsEditingUser(false);
      toast.success("Username updated");
    } catch {
      toast.error("Failed to update username");
    }
  };

  return (
    <>
      {/* className="min-h-screen p-6 pt-16 flex flex-col md:flex-row items-center md:items-start justify-start md:justify-center gap-6" */}
      <div
        className="min-h-screen"
        style={{
          background:
            "radial-gradient(circle at top left, rgba(255,255,255,0.16), transparent 50%), linear-gradient(135deg, #6b7280, #111827)",
        }}
      >
        <Navbar user={user} todos={todos} onLogout={() => setOpen(true)} />

        <div className=" p-6 flex flex-col md:flex-row items-center md:items-start justify-start md:justify-center gap-3">
          {user && (
            <div className="hidden md:block w-full max-w-lg px-4 py-3 md:w-64 md:sticky md:top-6 md:mr-7">
              <UserProfile
                user={user}
                isEditingUser={isEditingUser}
                newUsername={newUsername}
                setNewUsername={setNewUsername}
                setIsEditingUser={setIsEditingUser}
                saveUsername={saveUsername}
              />

              <TodoStats todos={todos} />

              {todos.length > 0 && (
                <TodoChart
                  completed={todos.filter((t) => t.completed).length}
                  remaining={todos.filter((t) => !t.completed).length}
                />
              )}
            </div>
          )}

          {/* Todo Card */}
          <div className="w-full max-w-lg bg-white/90 p-5 mt-2 rounded-2xl shadow-xl">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
              Your Todo List
            </h2>

            {/* Add todo */}
            <div className="flex flex-col gap-3 mb-5">
              <input
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && todoCreate()}
                placeholder="Add a new todo..."
                className="border border-gray-300 bg-white rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-gray-800">
                  Deadline
                </label>
                <input
                  type="date"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className=" bg-gray-100 border border-gray-400 rounded text-gray-700 px-2 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <button
                onClick={todoCreate}
                className="bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold transition"
              >
                Add Todo
              </button>
            </div>

            {/* Todo list */}
            {loading ? (
              <p className="text-center text-gray-500">Loading...</p>
            ) : todos.length === 0 ? (
              <p className="text-center text-gray-400">No todos yet.</p>
            ) : (
              <div className="max-h-82 overflow-y-auto space-y-1">
                {todos.map((todo) => (
                  <li
                    key={todo._id}
                    className="bg-gray-50 px-4 py-2 rounded-lg shadow-sm border border-gray-200 hover:bg-gray-200 transition"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-green-300"
                        checked={todo.completed}
                        onChange={() => todoStatus(todo._id)}
                      />

                      {editingTodoId === todo._id ? (
                        <input
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="border border-gray-300 bg-white px-2 py-1 rounded flex-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      ) : (
                        <span
                          className={`flex-1 ${
                            todo.completed
                              ? "line-through text-gray-500"
                              : "text-gray-900"
                          }`}
                        >
                          {todo.text}
                        </span>
                      )}

                      {editingTodoId === todo._id ? (
                        <button
                          onClick={() => saveEdit(todo._id)}
                          className="text-green-600"
                        >
                          💾
                        </button>
                      ) : (
                        <button
                          onClick={() => startEdit(todo)}
                          className="text-yellow-500"
                        >
                          ✏️
                        </button>
                      )}

                      <button
                        onClick={() => todoDelete(todo._id)}
                        className="text-red-500"
                      >
                        🗑️
                      </button>
                    </div>

                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <div>
                        {editingTodoId === todo._id ? (
                          <input
                            type="date"
                            value={editingDeadline}
                            onChange={(e) => setEditingDeadline(e.target.value)}
                            className="border border-gray-300 bg-white text-gray-900 px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                          />
                        ) : (
                          <span>
                            {todo.deadline
                              ? `Deadline: ${new Date(
                                  todo.deadline
                                ).toLocaleDateString()}`
                              : "No deadline"}
                          </span>
                        )}
                      </div>

                      <span className="ml-auto">
                        Created: {new Date(todo.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </li>
                ))}
              </div>
            )}

            <ConfirmModal
              isOpen={open}
              title="Confirm Logout"
              message="Are you sure you want to log out?"
              onConfirm={() => {
                setOpen(false);
              }}
              onCancel={() => setOpen(false)}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;
