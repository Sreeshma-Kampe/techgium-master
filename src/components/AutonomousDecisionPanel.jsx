import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  Play, 
  CheckCircle, 
  ArrowUp, 
  ArrowDown,
  Minus,
  Loader2,
  Shield,
  Cpu,
  Radio,
  Layers,
  Route
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const ActionButton = ({ action, onExecute, disabled }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const getIcon = () => {
    switch (action.decision) {
      case 'Scale UPF': return Cpu;
      case 'Reallocate PRBs': return Radio;
      case 'Prioritize URLLC': return Layers;
      case 'Reroute Traffic': return Route;
      default: return Zap;
    }
  };
  
  const Icon = getIcon();
  
  return (
    <motion.button
      className={`relative p-4 rounded-xl border transition-all ${
        disabled 
          ? 'border-gray-700/30 bg-dark-700/30 cursor-not-allowed opacity-50'
          : 'border-neon-blue/30 bg-dark-700/50 hover:bg-neon-blue/10 hover:border-neon-blue/50'
      }`}
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => !disabled && onExecute(action)}
      disabled={disabled}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${disabled ? 'bg-gray-700/50' : 'bg-neon-blue/10'}`}>
          <Icon className={`w-5 h-5 ${disabled ? 'text-gray-500' : 'text-neon-blue'}`} />
        </div>
        <div className="text-left">
          <div className={`font-semibold ${disabled ? 'text-gray-500' : 'text-white'}`}>
            {action.decision}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className={`px-2 py-0.5 rounded ${
              action.type === 'Automatic' ? 'bg-neon-green/20 text-neon-green' : 'bg-neon-amber/20 text-neon-amber'
            }`}>
              {action.type}
            </span>
            <span className={`px-2 py-0.5 rounded ${
              action.confidence === 'High' ? 'bg-neon-green/10 text-neon-green' :
              action.confidence === 'Medium' ? 'bg-neon-amber/10 text-neon-amber' : 'bg-gray-500/10 text-gray-400'
            }`}>
              {action.confidence} Confidence
            </span>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {isHovered && !disabled && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="absolute right-4 top-1/2 -translate-y-1/2"
          >
            <Play className="w-5 h-5 text-neon-blue" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

const ResultIndicator = ({ label, direction }) => {
  const getConfig = () => {
    switch (direction) {
      case 'decreased':
        return { icon: ArrowDown, color: 'text-neon-green', text: '↓ Decreased' };
      case 'increased':
        return { icon: ArrowUp, color: 'text-neon-green', text: '↑ Increased' };
      case 'stable':
        return { icon: Minus, color: 'text-gray-400', text: '→ Stable' };
      default:
        return { icon: Minus, color: 'text-gray-400', text: '-' };
    }
  };
  
  const config = getConfig();
  
  return (
    <div className="flex items-center justify-between p-3 bg-dark-700/50 rounded-lg">
      <span className="text-sm text-gray-400">{label}</span>
      <span className={`text-sm font-semibold ${config.color}`}>{config.text}</span>
    </div>
  );
};

const AutonomousDecisionPanel = () => {
  const { predictions, aiDecision, executeAIAction } = useNetworkStore();
  
  const availableActions = [
    { decision: 'Scale UPF', type: 'Automatic', confidence: 'High' },
    { decision: 'Reallocate PRBs', type: 'Automatic', confidence: 'High' },
    { decision: 'Prioritize URLLC', type: 'Recommended', confidence: 'Medium' },
    { decision: 'Reroute Traffic', type: 'Recommended', confidence: 'Medium' },
  ];
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-6">
        <motion.div 
          className="p-2 rounded-lg bg-gradient-to-br from-neon-green/20 to-neon-blue/20"
          animate={{ 
            boxShadow: aiDecision.isExecuting 
              ? ['0 0 0 rgba(0, 255, 136, 0)', '0 0 20px rgba(0, 255, 136, 0.3)', '0 0 0 rgba(0, 255, 136, 0)']
              : '0 0 0 rgba(0, 255, 136, 0)'
          }}
          transition={{ duration: 1, repeat: aiDecision.isExecuting ? Infinity : 0 }}
        >
          <Zap className="w-5 h-5 text-neon-green" />
        </motion.div>
        <div>
          <h2 className="text-lg font-semibold text-white">Autonomous Decision & Action</h2>
          <p className="text-xs text-gray-500">AI-driven network optimization controls</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Actions */}
        <div className="space-y-3">
          <div className="text-sm text-gray-400 mb-2">Available AI Actions</div>
          {availableActions.map((action) => (
            <ActionButton
              key={action.decision}
              action={action}
              onExecute={executeAIAction}
              disabled={aiDecision.isExecuting}
            />
          ))}
        </div>
        
        {/* Current Decision & Results */}
        <div className="space-y-4">
          {/* Current Decision */}
          <div className={`rounded-xl p-4 border ${
            aiDecision.currentDecision
              ? 'bg-gradient-to-r from-neon-blue/10 to-neon-green/10 border-neon-blue/30'
              : 'bg-dark-700/30 border-gray-700/30'
          }`}>
            <div className="flex items-center gap-2 mb-3">
              {aiDecision.isExecuting ? (
                <Loader2 className="w-5 h-5 text-neon-blue animate-spin" />
              ) : aiDecision.currentDecision ? (
                <CheckCircle className="w-5 h-5 text-neon-green" />
              ) : (
                <Shield className="w-5 h-5 text-gray-500" />
              )}
              <span className="text-sm font-semibold text-white">
                {aiDecision.isExecuting ? 'Executing Action...' : 
                 aiDecision.currentDecision ? 'Last Action Executed' : 'No Recent Actions'}
              </span>
            </div>
            
            {aiDecision.currentDecision && (
              <div className="space-y-2">
                <div className="text-lg font-semibold text-neon-blue">{aiDecision.currentDecision}</div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-dark-600 text-gray-400">
                    {aiDecision.actionType}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-dark-600 text-gray-400">
                    {aiDecision.confidenceLevel} Confidence
                  </span>
                </div>
              </div>
            )}
          </div>
          
          {/* Post-Action Results */}
          {aiDecision.postActionResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <div className="text-sm text-gray-400 mb-2">Post-Action Results</div>
              <ResultIndicator label="Latency" direction={aiDecision.postActionResult.latency} />
              <ResultIndicator label="Throughput" direction={aiDecision.postActionResult.throughput} />
              <ResultIndicator label="SLA Risk" direction={aiDecision.postActionResult.slaRisk} />
            </motion.div>
          )}
          
          {/* No Action State */}
          {!aiDecision.currentDecision && !aiDecision.isExecuting && (
            <div className="text-center py-8 text-gray-500">
              <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Select an action to optimize the network</p>
              <p className="text-xs mt-1 text-gray-600">
                Actions will modify simulated network state in real-time
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AutonomousDecisionPanel;
