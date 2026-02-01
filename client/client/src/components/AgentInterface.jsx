import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, Sparkles, Terminal, Zap, Clock, ChevronRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import StepCard from './StepCard'; // ✅ Import your component
import config from '../config';

// ✅ Define default placeholder steps for immediate feedback
const DEFAULT_STEPS = [
  { id: 1, title: 'Context Analysis', desc: 'Parsing user intent and constraints', status: 'active' },
  { id: 2, title: 'Data Retrieval', desc: 'Fetching real-time data from web sources', status: 'pending' },
  { id: 3, title: 'Synthesizing Response', desc: 'Aggregating insights using Gemini 2.0', status: 'pending' },
];

const AgentInterface = () => {
  const [goal, setGoal] = useState('');
  const [status, setStatus] = useState('idle');
  const [steps, setSteps] = useState([]); // Start empty
  const [taskId, setTaskId] = useState(null);
  const [taskData, setTaskData] = useState(null);
  const pollingRef = useRef(null);
  // Add this inside your AgentInterface component
const [history, setHistory] = useState([]);

// Fetch history on load
useEffect(() => {
  const fetchHistory = async () => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/orchestrate`);
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error("Failed to load history");
    }
  };
  fetchHistory();
}, [status]); // Reload history when a new task finishes

  useEffect(() => {
    if (!taskId) return;

    const poll = async () => {
      try {
        const res = await fetch(`${config.API_BASE_URL}/orchestrate/${taskId}`);
        if (!res.ok) throw new Error('Failed to fetch task');
        const task = await res.json();
        
        // Update with real steps from server
        setSteps(task.steps || []);
        setStatus(task.status || 'running');
        setTaskData(task);

        if (task.status === 'completed' || task.status === 'error') {
          clearInterval(pollingRef.current);
          pollingRef.current = null;
        }
      } catch (err) {
        clearInterval(pollingRef.current);
        setStatus('error');
        console.error('Polling error', err);
      }
    };

    poll();
    pollingRef.current = setInterval(poll, 2500);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [taskId]);

  const handleRunAgent = async () => {
    if (!goal) return;
    
    // ✅ 1. Show placeholders IMMEDIATELY so cards appear instantly
    setSteps(DEFAULT_STEPS);
    setStatus('running');
    setTaskData(null); 
    
    try {
      const res = await fetch(`${config.API_BASE_URL}/orchestrate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal })
      });
      
      if (!res.ok) throw new Error('Orchestration request failed');
      const created = await res.json();
      
      setTaskId(created._id || created.id);
      // ✅ 2. Overwrite placeholders with the Real AI plan once it arrives
      setSteps(created.steps || []);
      setStatus(created.status || 'running');
    } catch (err) {
      console.error('Fetch Error:', err);
      setStatus('error');
    }
  };

  return (
    <div className="flex h-screen bg-[#050505] text-slate-200 selection:bg-blue-500/30">
      
      {/* Sidebar - History */}
      <aside className="w-64 border-r border-white/5 bg-[#080808] p-6 hidden md:flex flex-col">
        <div className="flex items-center gap-2 mb-10 px-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
                <Bot size={20} className="text-white" />
            </div>
            <span className="font-bold tracking-tight text-lg">Orchestra.ai</span>
        </div>
        
        <div className="flex-1">
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-semibold mb-4 px-2">Recent Tasks</p>
          <div className="space-y-1 overflow-y-auto max-h-[calc(100vh-200px)]">
      {history.map((item) => (
        <button 
          key={item._id} 
          onClick={() => {
            setTaskId(item._id); // Load this old task into view!
            setGoal(item.goal);
          }}
          className="w-full text-left px-3 py-2 text-sm text-slate-400 hover:bg-white/5 hover:text-white rounded-md transition-all flex items-center gap-2 group"
        >
          <Clock size={14} className="opacity-40 group-hover:opacity-100 min-w-3.5" />
          <span className="truncate">{item.goal}</span>
        </button>
      ))}
        </div>
        </div>
    </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-start p-6 pt-24 relative overflow-y-auto no-scrollbar">
        
        {/* Decorative Background Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="w-full max-w-3xl z-10">
          <header className="mb-10 text-center">
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium mb-4"
            >
              <Sparkles size={12} />
              <span>Powered by Gemini 2.0 & LangChain</span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
              What are we <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-indigo-400">orchestrating</span> today?
            </h2>
          </header>

          {/* Input Unit */}
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-linear-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative bg-[#0d0d0d] border border-white/10 rounded-2xl p-2 flex items-center shadow-2xl">
              <input
                type="text"
                placeholder="Ex: Analyze the impact of Agentic AI on Data Engineering jobs..."
                className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-slate-200 placeholder:text-slate-600"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRunAgent()}
              />
              <button 
                onClick={handleRunAgent}
                disabled={status === 'running'}
                className="bg-white text-black font-bold px-6 py-3 rounded-xl hover:bg-blue-500 hover:text-white transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{status === 'running' ? 'Running...' : 'Run Agent'}</span>
                <Zap size={16} fill="currentColor" />
              </button>
            </div>
          </div>

          {/* Execution Steps - ✅ Uses StepCard Component */}
          <AnimatePresence>
            {(status === 'running' || status === 'completed' || status === 'error') && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                {steps.map((step, idx) => (
                  <StepCard key={step._id || step.id || idx} step={step} index={idx} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result Box */}
          <AnimatePresence>
            {status === 'completed' && taskData?.result && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-12 w-full bg-[#0d0d0d] border border-blue-500/20 rounded-2xl p-8 shadow-2xl relative overflow-hidden mb-20"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-3xl rounded-full" />
                
                <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                  <div className="bg-blue-500/10 p-2 rounded-lg text-blue-400">
                    <Terminal size={20} />
                  </div>
                  <h3 className="text-xl font-bold text-white">Orchestration Result</h3>
                </div>

                <div className="prose prose-invert max-w-none">
                  <div className="text-slate-300 leading-relaxed whitespace-pre-wrap font-sans text-sm md:text-base">
                    {taskData.result}
                  </div>
                </div>

                <button 
                  onClick={() => {
                    setGoal('');
                    setStatus('idle');
                    setTaskId(null);
                    setTaskData(null);
                    setSteps([]);
                  }}
                  className="mt-8 text-xs font-mono text-slate-500 hover:text-blue-400 transition-colors flex items-center gap-2"
                >
                  <ChevronRight size={14} /> Start New Orchestration
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Info */}
        <footer className="fixed bottom-8 flex items-center gap-6 text-[11px] font-mono text-slate-600 bg-[#050505]/80 backdrop-blur-sm px-4 py-1 rounded-full border border-white/5">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${status === 'error' ? 'bg-red-500' : 'bg-green-500'} animate-pulse`} /> 
            SYSTEM: {status === 'error' ? 'OFFLINE' : 'OPTIMAL'}
          </div>
          <div className="flex items-center gap-2"><Terminal size={12} /> LATENCY: 24ms</div>
        </footer>
      </main>
    </div>
  );
};

export default AgentInterface;