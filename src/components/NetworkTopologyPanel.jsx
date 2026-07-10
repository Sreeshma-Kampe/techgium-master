import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Network, 
  Smartphone, 
  Radio, 
  Server, 
  Cloud,
  Wifi,
  ArrowRight,
  Circle,
  Plus,
  Minus,
  Settings
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const NetworkNode = ({ type, label, status, metrics, position, onClick, isSelected }) => {
  const getNodeConfig = () => {
    switch (type) {
      case 'ue':
        return { icon: Smartphone, color: 'neon-green', size: 'w-12 h-12' };
      case 'gnb':
        return { icon: Radio, color: 'neon-blue', size: 'w-16 h-16' };
      case 'amf':
      case 'smf':
      case 'upf':
      case 'nrf':
        return { icon: Server, color: 'purple-400', size: 'w-14 h-14' };
      case 'cloud':
        return { icon: Cloud, color: 'cyan-400', size: 'w-16 h-16' };
      default:
        return { icon: Circle, color: 'gray-400', size: 'w-12 h-12' };
    }
  };
  
  const config = getNodeConfig();
  const Icon = config.icon;
  
  const getStatusColor = () => {
    switch (status) {
      case 'healthy': return 'bg-neon-green';
      case 'warning': return 'bg-neon-amber';
      case 'critical': return 'bg-neon-red';
      default: return 'bg-gray-500';
    }
  };
  
  return (
    <motion.div
      className={`absolute cursor-pointer transition-all ${position}`}
      whileHover={{ scale: 1.1 }}
      onClick={onClick}
    >
      <div className={`relative ${config.size} rounded-xl bg-dark-700/80 border-2 ${
        isSelected ? `border-${config.color}` : 'border-gray-700'
      } flex items-center justify-center backdrop-blur-sm`}>
        <Icon className={`w-6 h-6 text-${config.color}`} />
        
        {/* Status indicator */}
        <motion.div
          className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${getStatusColor()}`}
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      </div>
      
      <div className="text-center mt-1">
        <div className="text-xs text-white font-medium">{label}</div>
        {metrics && (
          <div className="text-[10px] text-gray-500">{metrics}</div>
        )}
      </div>
    </motion.div>
  );
};

const ConnectionLine = ({ from, to, status, animated }) => {
  const getLineColor = () => {
    switch (status) {
      case 'active': return '#00ff88';
      case 'congested': return '#ffa502';
      case 'failed': return '#ff4757';
      default: return '#666';
    }
  };
  
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
      <defs>
        <linearGradient id={`gradient-${from}-${to}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={getLineColor()} stopOpacity="0.3" />
          <stop offset="50%" stopColor={getLineColor()} stopOpacity="1" />
          <stop offset="100%" stopColor={getLineColor()} stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {animated && (
        <motion.circle
          r="3"
          fill={getLineColor()}
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 1, 0],
            cx: [from.x, to.x],
            cy: [from.y, to.y],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
      )}
    </svg>
  );
};

const NetworkTopologyPanel = () => {
  const { networkState, updateNetworkState } = useNetworkStore();
  const [selectedNode, setSelectedNode] = useState(null);
  const [ueCount, setUeCount] = useState(5);
  const [gnbCount, setGnbCount] = useState(3);
  
  const getNodeStatus = (type, id) => {
    switch (type) {
      case 'gnb':
        return networkState.ran.prbUtilizationDL > 80 ? 'warning' : 'healthy';
      case 'amf':
        return networkState.core.amfLoad > 80 ? 'critical' : networkState.core.amfLoad > 60 ? 'warning' : 'healthy';
      case 'smf':
        return networkState.core.smfLoad > 80 ? 'critical' : networkState.core.smfLoad > 60 ? 'warning' : 'healthy';
      case 'upf':
        return networkState.xnf.upf.cpu > 80 ? 'critical' : networkState.xnf.upf.cpu > 60 ? 'warning' : 'healthy';
      default:
        return 'healthy';
    }
  };
  
  const addUE = () => setUeCount(prev => Math.min(prev + 1, 10));
  const removeUE = () => setUeCount(prev => Math.max(prev - 1, 1));
  const addGNB = () => setGnbCount(prev => Math.min(prev + 1, 5));
  const removeGNB = () => setGnbCount(prev => Math.max(prev - 1, 1));
  
  // Calculate UE positions in a semi-circle
  const getUEPosition = (index, total) => {
    const startAngle = -60;
    const endAngle = 60;
    const angle = startAngle + (endAngle - startAngle) * (index / (total - 1 || 1));
    const radians = (angle * Math.PI) / 180;
    const radius = 120;
    const x = 80 + radius * Math.sin(radians);
    const y = 180 - radius * Math.cos(radians);
    return `left-[${Math.round(x)}px] top-[${Math.round(y)}px]`;
  };
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10">
            <Network className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Network Topology</h2>
            <p className="text-xs text-gray-500">Interactive 5G network visualization</p>
          </div>
        </div>
        
        {/* Topology Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-dark-700/50 rounded-lg p-2">
            <Smartphone className="w-4 h-4 text-neon-green" />
            <span className="text-xs text-gray-400">UEs:</span>
            <button onClick={removeUE} className="p-1 hover:bg-dark-600 rounded">
              <Minus className="w-3 h-3 text-gray-400" />
            </button>
            <span className="text-sm font-mono text-white w-4 text-center">{ueCount}</span>
            <button onClick={addUE} className="p-1 hover:bg-dark-600 rounded">
              <Plus className="w-3 h-3 text-gray-400" />
            </button>
          </div>
          
          <div className="flex items-center gap-2 bg-dark-700/50 rounded-lg p-2">
            <Radio className="w-4 h-4 text-neon-blue" />
            <span className="text-xs text-gray-400">gNBs:</span>
            <button onClick={removeGNB} className="p-1 hover:bg-dark-600 rounded">
              <Minus className="w-3 h-3 text-gray-400" />
            </button>
            <span className="text-sm font-mono text-white w-4 text-center">{gnbCount}</span>
            <button onClick={addGNB} className="p-1 hover:bg-dark-600 rounded">
              <Plus className="w-3 h-3 text-gray-400" />
            </button>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Topology Diagram */}
        <div className="lg:col-span-2 relative h-[400px] bg-dark-700/30 rounded-xl overflow-hidden">
          {/* Grid background */}
          <div className="absolute inset-0 opacity-20">
            <svg width="100%" height="100%">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#00d4ff" strokeWidth="0.5" opacity="0.3" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
          
          {/* Connection lines (simplified) */}
          <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
            {/* UE to gNB connections */}
            <line x1="15%" y1="20%" x2="35%" y2="45%" stroke="#00ff88" strokeWidth="1" opacity="0.5" strokeDasharray="4,4" />
            <line x1="25%" y1="25%" x2="35%" y2="45%" stroke="#00ff88" strokeWidth="1" opacity="0.5" strokeDasharray="4,4" />
            
            {/* gNB to Core connections */}
            <line x1="40%" y1="50%" x2="55%" y2="40%" stroke="#00d4ff" strokeWidth="2" opacity="0.6" />
            <line x1="40%" y1="50%" x2="55%" y2="55%" stroke="#00d4ff" strokeWidth="2" opacity="0.6" />
            <line x1="40%" y1="50%" x2="55%" y2="70%" stroke="#00d4ff" strokeWidth="2" opacity="0.6" />
            
            {/* Core interconnections */}
            <line x1="62%" y1="40%" x2="62%" y2="55%" stroke="#a855f7" strokeWidth="1" opacity="0.4" />
            <line x1="62%" y1="55%" x2="62%" y2="70%" stroke="#a855f7" strokeWidth="1" opacity="0.4" />
            
            {/* UPF to Cloud */}
            <line x1="68%" y1="70%" x2="85%" y2="55%" stroke="#22d3ee" strokeWidth="2" opacity="0.6" />
          </svg>
          
          {/* Network Nodes */}
          <div className="relative z-10 h-full p-4">
            {/* UE Layer */}
            <div className="absolute left-[5%] top-[15%]">
              <div className="text-xs text-gray-500 mb-2">User Equipment</div>
              <div className="flex flex-col gap-3">
                {Array.from({ length: Math.min(ueCount, 5) }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-2"
                  >
                    <div className="w-8 h-8 rounded-lg bg-dark-700/80 border border-neon-green/30 flex items-center justify-center">
                      <Smartphone className="w-4 h-4 text-neon-green" />
                    </div>
                    <span className="text-[10px] text-gray-400">UE-{i + 1}</span>
                  </motion.div>
                ))}
                {ueCount > 5 && (
                  <div className="text-xs text-gray-500">+{ueCount - 5} more</div>
                )}
              </div>
            </div>
            
            {/* gNB Layer */}
            <div className="absolute left-[30%] top-[30%]">
              <div className="text-xs text-gray-500 mb-2">RAN (gNodeB)</div>
              <div className="flex flex-col gap-3">
                {Array.from({ length: gnbCount }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-2"
                  >
                    <div className={`w-10 h-10 rounded-lg bg-dark-700/80 border ${
                      getNodeStatus('gnb', i) === 'warning' ? 'border-neon-amber/50' : 'border-neon-blue/30'
                    } flex items-center justify-center relative`}>
                      <Radio className="w-5 h-5 text-neon-blue" />
                      <motion.div
                        className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${
                          getNodeStatus('gnb', i) === 'warning' ? 'bg-neon-amber' : 'bg-neon-green'
                        }`}
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                    </div>
                    <div>
                      <div className="text-xs text-white">gNB-{i + 1}</div>
                      <div className="text-[10px] text-gray-500">
                        PRB: {(networkState.ran.prbUtilizationDL + (i * 5 - 5)).toFixed(0)}%
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            
            {/* 5GC Layer */}
            <div className="absolute left-[55%] top-[25%]">
              <div className="text-xs text-gray-500 mb-2">5G Core</div>
              <div className="flex flex-col gap-2">
                {['AMF', 'SMF', 'UPF'].map((nf, i) => {
                  const status = getNodeStatus(nf.toLowerCase(), 0);
                  const load = nf === 'AMF' ? networkState.core.amfLoad : 
                              nf === 'SMF' ? networkState.core.smfLoad :
                              networkState.xnf.upf.cpu;
                  return (
                    <motion.div
                      key={nf}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.15 }}
                      className="flex items-center gap-2"
                    >
                      <div className={`w-10 h-10 rounded-lg bg-dark-700/80 border ${
                        status === 'critical' ? 'border-neon-red/50' :
                        status === 'warning' ? 'border-neon-amber/50' : 'border-purple-500/30'
                      } flex items-center justify-center relative`}>
                        <Server className="w-5 h-5 text-purple-400" />
                        <motion.div
                          className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${
                            status === 'critical' ? 'bg-neon-red' :
                            status === 'warning' ? 'bg-neon-amber' : 'bg-neon-green'
                          }`}
                          animate={{ opacity: [1, 0.5, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        />
                      </div>
                      <div>
                        <div className="text-xs text-white">{nf}</div>
                        <div className="text-[10px] text-gray-500">
                          {load.toFixed(0)}% load
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
            
            {/* Data Network */}
            <div className="absolute right-[8%] top-[40%]">
              <div className="text-xs text-gray-500 mb-2">Data Network</div>
              <div className="w-14 h-14 rounded-xl bg-dark-700/80 border border-cyan-500/30 flex items-center justify-center">
                <Cloud className="w-7 h-7 text-cyan-400" />
              </div>
              <div className="text-xs text-white mt-1 text-center">Internet</div>
            </div>
          </div>
          
          {/* Flow indicators */}
          <div className="absolute bottom-4 left-4 flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-neon-green" />
              <span className="text-gray-500">Uplink</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-neon-blue" />
              <span className="text-gray-500">Downlink</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-purple-400" />
              <span className="text-gray-500">Control Plane</span>
            </div>
          </div>
        </div>
        
        {/* Node Details Panel */}
        <div className="space-y-4">
          <div className="text-sm text-gray-400 font-medium">Network Summary</div>
          
          <div className="space-y-3">
            <div className="bg-dark-700/30 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">Total UEs</span>
                <span className="text-lg font-mono text-neon-green">
                  {networkState.global.activeUEs.toLocaleString()}
                </span>
              </div>
              <div className="text-[10px] text-gray-600">
                Simulated: {ueCount} visible
              </div>
            </div>
            
            <div className="bg-dark-700/30 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">Active gNBs</span>
                <span className="text-lg font-mono text-neon-blue">{gnbCount}</span>
              </div>
              <div className="text-[10px] text-gray-600">
                Avg PRB: {networkState.ran.prbUtilizationDL.toFixed(0)}%
              </div>
            </div>
            
            <div className="bg-dark-700/30 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">Core NFs</span>
                <span className="text-lg font-mono text-purple-400">6</span>
              </div>
              <div className="text-[10px] text-gray-600">
                AMF, SMF, UPF, NRF, AUSF, UDM
              </div>
            </div>
            
            <div className="bg-dark-700/30 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-2">Connection Status</div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">N1/N2 (UE-AMF)</span>
                  <span className="text-neon-green">Active</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">N3 (gNB-UPF)</span>
                  <span className="text-neon-green">Active</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">N6 (UPF-DN)</span>
                  <span className="text-neon-green">Active</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Legend */}
          <div className="bg-dark-700/30 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-2">Status Legend</div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-neon-green" />
                <span className="text-gray-400">Healthy</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-neon-amber" />
                <span className="text-gray-400">Warning (&gt;60% load)</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-neon-red" />
                <span className="text-gray-400">Critical (&gt;80% load)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkTopologyPanel;
