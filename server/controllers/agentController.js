import Task from '../models/Task.js';
import { generateOrchestrationPlan, generateFinalResult } from '../services/agentService.js';

export const startOrchestration = async (req, res) => {
  try {
    const { goal } = req.body;
    console.log("🟢 [1] Received Goal:", goal);

    if (!goal) return res.status(400).json({ message: 'Goal is required' });

    // 1. Generate Plan
    const aiPlan = await generateOrchestrationPlan(goal);
    console.log("🟢 [2] Plan Generated with", aiPlan.steps.length, "steps");

    // 2. Save Initial Task
    const newTask = new Task({
      goal,
      status: 'running',
      steps: aiPlan.steps.map(step => ({
        ...step,
        status: step.id === 1 ? 'active' : 'pending' 
      }))
    });

    const savedTask = await newTask.save();
    console.log("🟢 [3] Task Saved to DB with ID:", savedTask._id);

    // 3. Send Response to Frontend (Don't keep browser waiting)
    res.status(201).json(savedTask);

    // ==========================================================
    // 4. BACKGROUND WORK STARTS HERE
    // ==========================================================
    console.log("🟠 [4] Starting Background AI Generation...");
    
    try {
      const finalResult = await generateFinalResult(goal, aiPlan.steps);
      console.log("🟢 [5] Final Result Generated (Length):", finalResult.length);

      // 5. Update Database
      const updated = await Task.findByIdAndUpdate(
        savedTask._id, 
        {
          result: finalResult,
          status: 'completed',
          $set: { "steps.$[].status": "complete" } // Use $set operator for array updates
        },
        { new: true }
      );

      console.log("🟢 [6] DB Updated Status:", updated.status);

    } catch (bgError) {
      console.error("🔴 [ERROR] Background Process Failed:", bgError);
      
      // Update DB to show error state so frontend stops spinning
      await Task.findByIdAndUpdate(savedTask._id, {
        status: 'error',
        result: "Failed to generate result."
      });
    }

  } catch (error) {
    console.error("🔴 [ERROR] Controller Crashed:", error);
    // Only send error response if we haven't sent one yet
    if (!res.headersSent) {
      res.status(500).json({ message: 'Server Error', error: error.message });
    }
  }
};