const mongoose = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/User");
const { devErr } = require("../utils/devErr");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function resolveAssignee(assignedTo) {
  if (!assignedTo || typeof assignedTo !== "string") {
    return null;
  }
  const trimmed = assignedTo.trim();
  if (isValidObjectId(trimmed)) {
    const byId = await User.findById(trimmed);
    if (byId && byId.role === "worker") return byId;
    return null;
  }
  const byEmail = await User.findOne({ email: trimmed.toLowerCase() });
  if (byEmail && byEmail.role === "worker") return byEmail;
  return null;
}

async function createTask(req, res) {
  try {
    const { title, description, assignedTo } = req.body;
    if (!title || !assignedTo) {
      return res
        .status(400)
        .json({ message: "Title and assignedTo (worker email or ID) are required" });
    }
    const worker = await resolveAssignee(assignedTo);
    if (!worker) {
      return res.status(400).json({
        message:
          "Could not find a worker with that email or ID. Assign a user with role worker.",
      });
    }
    const task = await Task.create({
      title: title.trim(),
      description: (description || "").trim(),
      assignedTo: worker._id,
    });
    const populated = await Task.findById(task._id).populate(
      "assignedTo",
      "name email"
    );
    res.status(201).json(populated);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(" ") });
    }
    console.error(err);
    res.status(500).json({ message: devErr(err) });
  }
}

async function getTasks(req, res) {
  try {
    let query = {};
    if (req.user.role === "worker") {
      query.assignedTo = req.user._id;
    }
    const tasks = await Task.find(query)
      .populate("assignedTo", "name email role")
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: devErr(err) });
  }
}

async function completeTask(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task id" });
    }
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    if (String(task.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only complete your own tasks" });
    }
    if (task.status === "completed") {
      const populated = await Task.findById(task._id).populate(
        "assignedTo",
        "name email"
      );
      return res.json(populated);
    }
    task.status = "completed";
    task.completedAt = new Date();
    await task.save();
    const populated = await Task.findById(task._id).populate(
      "assignedTo",
      "name email"
    );
    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: devErr(err) });
  }
}

module.exports = { createTask, getTasks, completeTask };
