import { useAgentStore } from '../store/useAgentStore';

export const useAgent = () => {
  const { setStatus, updateStepStatus, resetStore } = useAgentStore();

  const startOrchestration = async (goal) => {
    resetStore(); 
    setStatus('running');

    try {
      // Step 1: Handshake with Server
      updateStepStatus(1, 'active');
      
      const response = await fetch('http://localhost:5173/api/orchestrate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ goal }),
      });

      if (!response.ok) throw new Error('Failed to connect to orchestrator');

      const initialData = await response.json();
      // We need the taskId to fetch the results later
      const taskId = initialData._id; 
      
      updateStepStatus(1, 'complete');

      // Step 2: Simulated Backend Processing
      // In a real agentic flow, this is where the AI is working in the background
      updateStepStatus(2, 'active'); 
      await new Promise(r => setTimeout(r, 2000)); 
      updateStepStatus(2, 'complete');

      // Step 3: Synthesis & Fetching Real AI Result
      updateStepStatus(3, 'active');
      
      // Fetch the updated task that now contains the 'result' from Gemini
      const finalResponse = await fetch(`http://localhost:5000/api/orchestrate/${taskId}`);
      if (!finalResponse.ok) throw new Error('Failed to fetch final results');
      
      const finalData = await finalResponse.json();
      
      // LOGIC: At this point, finalData.result contains your AI text!
      console.log("AI Result Retrieved:", finalData.result);

      await new Promise(r => setTimeout(r, 1000)); // Brief pause for visual polish
      updateStepStatus(3, 'complete');

      setStatus('completed');
    } catch (error) {
      console.error("Orchestration Error:", error);
      setStatus('error');
      updateStepStatus(1, 'pending'); 
    }
  };

  return { startOrchestration };
};