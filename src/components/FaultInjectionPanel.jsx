import React from 'react';
import { motion } from 'framer-motion';
import { 
  Zap, 
  ServerCrash, 
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const FaultInjectionPanel = () => {
  const { injectTrafficSurge, injectXNFFailure, resetNetwork, aiDecision } = useNetworkStore();
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-neon-red/10">
          <AlertCircle className="w-5 h-5 text-neon-red" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Fault Injection</h2>
          <p className="text-xs text-gray-500">Simulate network anomalies</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <motion.button
          className="p-4 rounded-xl bg-gradient-to-r from-neon-amber/10 to-neon-red/10 border border-neon-amber/30 hover:border-neon-amber/50 transition-all group"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={injectTrafficSurge}
          disabled={aiDecision.isExecuting}
        >
          <Zap className="w-6 h-6 text-neon-amber mb-2 group-hover:animate-pulse" />
          <div className="text-sm font-semibold text-white">Simulate Traffic Surge</div>
          <div className="text-xs text-gray-500 mt-1">Increase load across cells</div>
        </motion.button>
        
        <motion.button
          className="p-4 rounded-xl bg-gradient-to-r from-neon-red/10 to-pink-500/10 border border-neon-red/30 hover:border-neon-red/50 transition-all group"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={injectXNFFailure}
          disabled={aiDecision.isExecuting}
        >
          <ServerCrash className="w-6 h-6 text-neon-red mb-2 group-hover:animate-pulse" />
          <div className="text-sm font-semibold text-white">Simulate xNF Failure</div>
          <div className="text-xs text-gray-500 mt-1">UPF resource exhaustion</div>
        </motion.button>
        
        <motion.button
          className="p-4 rounded-xl bg-dark-700/50 border border-gray-700/30 hover:border-neon-blue/50 transition-all group"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={resetNetwork}
        >
          <RotateCcw className="w-6 h-6 text-neon-blue mb-2 group-hover:animate-spin" />
          <div className="text-sm font-semibold text-white">Reset Network</div>
          <div className="text-xs text-gray-500 mt-1">Restore baseline state</div>
        </motion.button>
      </div>
    </div>
  );
};

export default FaultInjectionPanel;
