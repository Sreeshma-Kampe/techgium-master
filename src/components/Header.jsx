import React from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Radio, 
  Wifi, 
  Shield, 
  Zap,
  ToggleLeft,
  ToggleRight,
  Circle
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const Header = () => {
  const { networkState, isSimulationRunning, toggleSimulation } = useNetworkStore();
  
const getHealthStatus = () => {
  const { overallLatency, packetLoss, slaCompliance } = networkState.global;

  if (overallLatency < 20 && packetLoss < 1 && slaCompliance > 97) {
    return { icon: '✅', text: 'Stable', color: 'text-neon-green' };
  }

  if (overallLatency < 35 && packetLoss < 2) {
    return { icon: '⚠️', text: 'At Risk', color: 'text-neon-amber' };
  }

  return { icon: '❌', text: 'Degrading', color: 'text-neon-red' };
};




  // const getHealthStatus = () => {
  //   switch (networkState.healthStatus) {
  //     case 'stable':
  //       return { icon: '✅', text: 'Stable', color: 'text-neon-green' };
  //     case 'at-risk':
  //       return { icon: '⚠️', text: 'At Risk', color: 'text-neon-amber' };
  //     case 'degrading':
  //       return { icon: '❌', text: 'Degrading', color: 'text-neon-red' };
  //     default:
  //       return { icon: '✅', text: 'Stable', color: 'text-neon-green' };
  //   }
  // };
  
  const health = getHealthStatus();
  
  return (
    <header className="bg-dark-800/80 backdrop-blur-xl border-b border-neon-blue/20 sticky top-0 z-50">
      <div className="max-w-[1920px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center gap-4">
            <motion.div
              className="relative"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-blue to-neon-green flex items-center justify-center">
                <Radio className="w-6 h-6 text-dark-900" />
              </div>
              <motion.div
                className="absolute -inset-1 rounded-xl bg-gradient-to-br from-neon-blue to-neon-green opacity-30 blur-md"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>
            
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                Autonomous Network Brain
                <span className="text-neon-blue">– 5G Digital Twin</span>
              </h1>
              <p className="text-sm text-gray-400">
                Real-time, Predictive & Self-Healing Network Management
              </p>
            </div>
          </div>
          
          {/* Status & Controls */}
          <div className="flex items-center gap-6">
            {/* Network Health */}
            <div className="flex items-center gap-3 bg-dark-700/50 px-4 py-2 rounded-lg border border-gray-700/50">
              <span className="text-sm text-gray-400">Network Health:</span>
              <motion.div
                className={`flex items-center gap-2 ${health.color}`}
                animate={{ opacity: [1, 0.7, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <span className="text-lg">{health.icon}</span>
                <span className="font-semibold">{health.text}</span>
              </motion.div>
            </div>
            
            {/* Mode Toggle */}
            <div className="flex items-center gap-3 bg-dark-700/50 px-4 py-2 rounded-lg border border-gray-700/50">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <Circle 
                    className={`w-2 h-2 ${isSimulationRunning ? 'fill-neon-green text-neon-green' : 'fill-gray-500 text-gray-500'}`} 
                  />
                  <span className={`text-sm ${isSimulationRunning ? 'text-neon-green' : 'text-gray-500'}`}>
                    Simulation Mode
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Circle className="w-2 h-2 fill-gray-600 text-gray-600" />
                  <span className="text-sm text-gray-500">
                    Live API Mode <span className="text-xs">(Coming Soon)</span>
                  </span>
                </div>
              </div>
              
              <button
                onClick={toggleSimulation}
                className="ml-2 text-neon-blue hover:text-neon-green transition-colors"
              >
                {isSimulationRunning ? (
                  <ToggleRight className="w-8 h-8" />
                ) : (
                  <ToggleLeft className="w-8 h-8" />
                )}
              </button>
            </div>
            
            {/* Architecture Badge */}
            <div className="hidden xl:flex items-center gap-2 text-xs text-gray-500 bg-dark-700/30 px-3 py-2 rounded-lg">
              <Shield className="w-4 h-4 text-neon-blue" />
              <span>O-RAN | 3GPP | K8s Ready</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
