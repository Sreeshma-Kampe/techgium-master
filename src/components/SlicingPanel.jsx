import React from 'react';
import { motion } from 'framer-motion';
import { Layers, Gauge, Activity, Shield, AlertTriangle } from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const SliceCard = ({ name, label, metrics, color, icon: Icon }) => {
  const getViolationColor = (prob) => {
    if (prob < 5) return 'text-neon-green';
    if (prob < 15) return 'text-neon-amber';
    return 'text-neon-red';
  };
  
  return (
    <motion.div
      className="bg-dark-700/50 rounded-xl p-5 border border-gray-700/30"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${color}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-white">{label}</div>
            <div className="text-xs text-gray-500 uppercase">{name}</div>
          </div>
        </div>
        <motion.div
          className={`w-3 h-3 rounded-full ${
            metrics.slaViolationProb < 5 ? 'bg-neon-green' : 
            metrics.slaViolationProb < 15 ? 'bg-neon-amber' : 'bg-neon-red'
          }`}
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-xs text-gray-500 mb-1">Latency</div>
          <div className="text-xl font-mono text-white">
            {metrics.latency.toFixed(1)}
            <span className="text-sm text-gray-500 ml-1">ms</span>
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Throughput</div>
          <div className="text-xl font-mono text-white">
            {metrics.throughput.toFixed(0)}
            <span className="text-sm text-gray-500 ml-1">Mbps</span>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        {/* Reliability */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Reliability</span>
            <span className="text-neon-green font-mono">{metrics.reliability.toFixed(3)}%</span>
          </div>
          <div className="h-1.5 bg-dark-600 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-neon-green rounded-full"
              animate={{ width: `${(metrics.reliability / 100) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
        
        {/* SLA Violation Probability */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-700/50">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <AlertTriangle className="w-3 h-3" />
            SLA Violation Risk
          </div>
          <div className={`text-sm font-mono font-bold ${getViolationColor(metrics.slaViolationProb)}`}>
            {metrics.slaViolationProb.toFixed(1)}%
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const SlicingPanel = () => {
  const { networkState } = useNetworkStore();
  const { slices } = networkState;
  
  const sliceConfigs = [
    { 
      key: 'embb', 
      name: 'eMBB', 
      label: 'Enhanced Mobile Broadband',
      color: 'bg-blue-500/20 text-blue-400',
      icon: Activity
    },
    { 
      key: 'urllc', 
      name: 'URLLC', 
      label: 'Ultra-Reliable Low Latency',
      color: 'bg-red-500/20 text-red-400',
      icon: Gauge
    },
    { 
      key: 'mmtc', 
      name: 'mMTC', 
      label: 'Massive Machine Type Comm',
      color: 'bg-green-500/20 text-green-400',
      icon: Layers
    },
  ];
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-indigo-500/10">
          <Layers className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Network Slicing & SLA</h2>
          <p className="text-xs text-gray-500">Active Slices Performance & Compliance</p>
        </div>
        <div className="ml-auto flex items-center gap-2 px-3 py-1 bg-dark-700/50 rounded-full">
          <Shield className="w-4 h-4 text-neon-green" />
          <span className="text-xs text-gray-400">
            <span className="text-white font-mono">{Object.keys(slices).length}</span> Active Slices
          </span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sliceConfigs.map((config) => (
          <SliceCard
            key={config.key}
            name={config.name}
            label={config.label}
            metrics={slices[config.key]}
            color={config.color}
            icon={config.icon}
          />
        ))}
      </div>
      
      {/* Resource Rebalancing Indicator */}
      <div className="mt-4 p-4 bg-dark-700/30 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          >
            <Activity className="w-5 h-5 text-neon-blue" />
          </motion.div>
          <div>
            <div className="text-sm text-white">AI Resource Rebalancing</div>
            <div className="text-xs text-gray-500">Cross-slice optimization active</div>
          </div>
        </div>
        <div className="text-xs text-neon-blue px-3 py-1 bg-neon-blue/10 rounded-full">
          Monitoring
        </div>
      </div>
    </div>
  );
};

export default SlicingPanel;
