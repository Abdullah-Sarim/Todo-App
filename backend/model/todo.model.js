import mongoose from "mongoose";

const todoSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
  },
  completed: {
    type: Boolean,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // New fields
  createdAt: {
    type: Date,
    default: Date.now, // automatically sets creation time
  },
  deadline: {
    type: Date, // optional, can be set from frontend
  },
});

const Todo = mongoose.model("Todo", todoSchema);

export default Todo;
