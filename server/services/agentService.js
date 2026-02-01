import { GoogleGenerativeAI } from "@google/generative-ai";



const MODEL_NAME = "gemini-2.5-flash-lite";

export const generateOrchestrationPlan = async (goal) => {
  
  const API_KEY = process.env.GEMINI_API_KEY; 
  
  if (!API_KEY) {
    console.error("❌ ERROR: API Key is missing in generateOrchestrationPlan");
    throw new Error("API Key missing");
  }

  const genAI = new GoogleGenerativeAI(API_KEY); 
  
  const model = genAI.getGenerativeModel({ 
    model: MODEL_NAME,
    generationConfig: { responseMimeType: "application/json" }
  });

  const prompt = `
    You are an AI Agent Orchestrator. 
    User Goal: "${goal}"
    
    Tasks:
    1. Analyze the goal.
    2. Define 3 logical execution steps.
    3. For each step, provide a concise 'title' and a technical 'desc'.
    
    Return exactly this JSON structure:
    {
      "steps": [
        { "id": 1, "title": "Step 1 Title", "desc": "Step 1 description" },
        { "id": 2, "title": "Step 2 Title", "desc": "Step 2 description" },
        { "id": 3, "title": "Step 3 Title", "desc": "Step 3 description" }
      ]
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    let responseText = result.response.text();
    // Clean potential markdown formatting
    responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(responseText);
  } catch (error) {
    console.error("Gemini Plan Error:", error);
    // Return fallback to prevent UI crash
    return {
      steps: [
        { id: 1, title: 'Connection Error', desc: 'Check server terminal for details.' },
        { id: 2, title: 'API Key Issue', desc: 'Verify your Google AI Studio key.' },
        { id: 3, title: 'Retry', desc: 'Please try again.' }
      ]
    };
  }
};

export const generateFinalResult = async (goal, steps) => {
  const API_KEY = process.env.GEMINI_API_KEY;
  const genAI = new GoogleGenerativeAI(API_KEY);

  const model = genAI.getGenerativeModel({ model: MODEL_NAME });
  
  const prompt = `
    User Goal: "${goal}"
    Executed Steps: ${JSON.stringify(steps)}
    
    Based on the goal and the steps planned, provide a comprehensive final response. 
    Use markdown formatting.
  `;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Gemini Result Error:", error);
    return "Failed to synthesize final result. Please check server logs.";
  }
};