import React from 'react';
import AgentInterface from './components/AgentInterface';
import StepCard from './components/StepCard';

function App() {
  return (
    <div className="App">
      {/* You can wrap the interface in a Provider here later 
          when we add State Management (Zustand) 
      */}
      <AgentInterface />
    </div>
  );
}

export default App;