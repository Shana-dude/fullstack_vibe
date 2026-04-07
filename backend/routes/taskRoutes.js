const express = require("express");
const { authMiddleware, requireAdmin, requireWorker } = require("../middleware/auth");
const {
  createTask,
  getTasks,
  completeTask,
} = require("../controllers/taskController");

const router = express.Router();

router.post("/create", authMiddleware, requireAdmin, createTask);
router.get("/", authMiddleware, getTasks);
router.put("/:id/complete", authMiddleware, requireWorker, completeTask);

module.exports = router;
