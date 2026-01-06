import { useState, useRef, useEffect } from "react";
import TodoStats from "./TodoStats";
import TodoChart from "./TodoStatsChart";

function Navbar({ user, todos, onLogout }) {
  const dropdownRef = useRef(null);

  const [open, setOpen] = useState(false);

  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const remaining = total - completed;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <nav className=" top-0 z-40 w-full bg-gray-200 shadow-md px-6 py-3 relative">
      {/* Top row */}
      <div className="flex items-center justify-between">
        <h1 className="text-[20px] font-bold text-blue-600">Todo App</h1>

        {/* Desktop right */}
        <div className=" md:flex items-center gap-6">
          {user && (
            <>
              <span className=" block font-semibold text-gray-700">
                👤 {user.username}
              </span>
              <span className="hidden md:block text-gray-700">{user.email}</span>
            </>
          )}
          <button
            onClick={onLogout}
            className="hidden md:block bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm"
          >
            Logout
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-2xl text-gray-700"
        >
          ☰
        </button>
      </div>

      {open && (
        <div
          ref={dropdownRef}
          className="md:hidden absolute top-full mt-6 w-77 bg-white rounded-xl shadow-lg p-4 space-y-4 animate-slideDown"
        >
          {/* User info */}
          {user && (
            <div className="text-gray-700 border-b pb-3">
              <p className="font-semibold">👤 {user.username}</p>
              <p className="text-gray-600">{user.email}</p>
            </div>
          )}
          <TodoStats todos={todos} />

          {todos.length > 0 && (
            <TodoChart
              completed={todos.filter((t) => t.completed).length}
              remaining={todos.filter((t) => !t.completed).length}
            />
          )}
          {/* Logout */}
          <button
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-md text-sm"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
