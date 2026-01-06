import Button from "./Button";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  const navigate = useNavigate();

  const logout = async () => {
    // const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (!onConfirm) return;

    try {
      await api.get("/user/logout");
      localStorage.removeItem("jwt");
      toast.success("Logged out");
      navigate("/login");
    } catch {
      toast.error("Logout failed");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fadeIn">
      <div className="bg-white p-6 rounded-lg w-96 animate-scaleIn">
        <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl text-red-500 font-semibold">{title}</h2>

        <Button
          variant="primary"
          onClick={onCancel}
          className={`px-2 py-1 bg-transparent`}
          >
            ✖
          </Button>

        </div>
        <p className="mt-2 text-gray-600">{message}</p>
        <div className="flex justify-end gap-3 mt-6">
          <Button 
            variant="primary"
            onClick={onCancel}
          >
            Cancel
          </Button>
          
          <Button
            variant="danger"
            onClick={logout}
            >
            Confirm
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
