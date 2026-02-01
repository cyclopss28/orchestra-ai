import React from 'react';
import { CheckCircle2, CircleDashed, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

const StepCard = ({ step, index }) => {
  // distinct styles for each state
  const getStatusStyles = (status) => {
    switch (status) {
      case 'complete':
        return 'bg-blue-500/10 border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]';
      case 'active':
        return 'bg-blue-500/5 border-blue-500/30 ring-1 ring-blue-500/20';
      case 'pending':
      default:
        return 'bg-white/5 border-white/5 opacity-50';
    }
  };

  const getIcon = (status) => {
    switch (status) {
      case 'complete':
        return <CheckCircle2 size={18} className="text-blue-400" />;
      case 'active':
        return <CircleDashed size={18} className="text-blue-400 animate-spin" />;
      default:
        return <Layers size={18} className="text-slate-500" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className={`relative p-5 rounded-xl border transition-all duration-500 overflow-hidden group ${getStatusStyles(step.status)}`}
    >
      {/* Active State Background Pulse */}
      {step.status === 'active' && (
        <div className="absolute inset-0 bg-blue-500/5 animate-pulse" />
      )}

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-3">
          <div className={`p-2 rounded-lg transition-colors ${
            step.status === 'active' ? 'bg-blue-500/20' : 'bg-white/5'
          }`}>
            {getIcon(step.status)}
          </div>
          <span className="text-[10px] font-mono text-slate-500 opacity-60">
            STEP 0{index + 1}
          </span>
        </div>

        <h4 className={`font-semibold text-sm mb-1 transition-colors ${
          step.status === 'pending' ? 'text-slate-400' : 'text-slate-200'
        }`}>
          {step.title}
        </h4>
        
        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
          {step.desc}
        </p>
      </div>
    </motion.div>
  );
};

export default StepCard;