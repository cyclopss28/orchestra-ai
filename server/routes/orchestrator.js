import express from 'express';
import Task from '../models/Task.js'; // ⬅️ CRITICAL: You must import your model
import { startOrchestration } from '../controllers/agentController.js';

const router = express.Router();

// GET /api/orchestrate/:id
// Fetches a specific task by its MongoDB ID
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    
    res.json(task);
  } catch (err) {
    // Handle invalid ObjectIDs or server errors
    res.status(500).json({ message: "Error retrieving task", error: err.message });
  }
});

// POST /api/orchestrate
router.post('/', startOrchestration);

// Add this new GET route before export default router
router.get('/', async (req, res) => {
  try {
    // Fetch last 10 tasks, sorted by newest first
    const tasks = await Task.find().sort({ createdAt: -1 }).limit(10);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Error fetching history", error: err.message });
  }
});

export default router;