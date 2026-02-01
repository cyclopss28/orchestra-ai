import { create } from 'zustand';

export const useAgentStore = create((set) => ({
  status: 'idle', 
  goal: '',
  // These steps match your design and icons
  steps: [
    { id: 1, title: 'Context Analysis', desc: 'Parsing user intent and constraints', status: 'pending' },
    { id: 2, title: 'Data Retrieval', desc: 'Fetching real-time data from web sources', status: 'pending' },
    { id: 3, title: 'Synthesizing Response', desc: 'Aggregating insights using Gemini 2.0', status: 'pending' },
  ],
  setGoal: (goal) => set({ goal }),
  setStatus: (status) => set({ status }),
  updateStepStatus: (id, newStatus) => set((state) => ({
    steps: state.steps.map(step => 
      step.id === id ? { ...step, status: newStatus } : step
    )
  })),
  resetStore: () => set({
    status: 'idle',
    steps: [
      { id: 1, title: 'Context Analysis', desc: 'Parsing user intent and constraints', status: 'pending' },
      { id: 2, title: 'Data Retrieval', desc: 'Fetching real-time data from web sources', status: 'pending' },
      { id: 3, title: 'Synthesizing Response', desc: 'Aggregating insights using Gemini 2.0', status: 'pending' },
    ]
  })
}));