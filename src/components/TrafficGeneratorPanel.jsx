import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Send, 
  Activity, 
  Play, 
  Square, 
  Gauge,
  Package,
  ArrowUpDown,
  Clock,
  Zap,
  BarChart3
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const TrafficGeneratorPanel = () => {
  const { networkState, updateNetworkState, addEvent } = useNetworkStore();
  
  // Traffic generation state
  const [trafficConfig, setTrafficConfig] = useState({
    packetsPerSecond: 10000,
    packetSize: 1500, // bytes
    burstMode: false,
    burstSize: 50000,
    burstInterval: 5, // seconds
    trafficPattern: 'constant', // constant, sinusoidal, random, bursty
    protocolMix: {
      tcp: 60,
      udp: 30,
      icmp: 5,
      other: 5
    },
    qosClass: 'best-effort', // best-effort, voice, video, critical
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [stats, setStats] = useState({
    totalPacketsSent: 0,
    totalBytesSent: 0,
    currentPPS: 0,
    averageLatency: 0,
    droppedPackets: 0,
  });
  
  // Traffic generation simulation
  useEffect(() => {
    if (!isGenerating) return;
    
    const interval = setInterval(() => {
      console.log("Running generator...");
      let pps = trafficConfig.packetsPerSecond;
      
      // Apply traffic pattern
      switch (trafficConfig.trafficPattern) {
        case 'sinusoidal':
          pps = pps * (0.5 + 0.5 * Math.sin(Date.now() / 3000));
          break;
        case 'random':
          pps = pps * (0.3 + Math.random() * 0.7);
          break;
        case 'bursty':
          if (Math.random() < 0.1) {
            pps = trafficConfig.burstSize;
          }
          break;
      }
      
      const bytes = pps * trafficConfig.packetSize;
      const dropped = Math.floor(pps * (networkState.global.packetLoss / 100));
      
      setStats(prev => ({
        totalPacketsSent: prev.totalPacketsSent + pps,
        totalBytesSent: prev.totalBytesSent + bytes,
        currentPPS: Math.max(1, Math.round(pps)),
        // averageLatency: networkState.global.overallLatency,
        averageLatency: (prev.averageLatency * 0.8 + networkState.global.overallLatency * 0.2),
        droppedPackets: prev.droppedPackets + dropped,
      }));
      
      // Update network state based on traffic load
      const loadFactor = pps / 20000; // Normalize to expected max
     const current = useNetworkStore.getState().networkState;

updateNetworkState({
  global: {
    ...current.global,
    activeUEs: Math.floor(8000 + loadFactor * 30000),   // 🔥 NEW
    aggregateThroughput: Math.min(2000, current.global.aggregateThroughput * (1 + loadFactor * 0.05)),
    overallLatency: current.global.overallLatency * (1 + loadFactor * 0.02),
    packetLoss: Math.min(10, current.global.packetLoss + loadFactor * 2)  // 🔥 NEW
  },
  ran: {
    ...current.ran,
    prbUtilizationDL: Math.min(100, current.ran.prbUtilizationDL + loadFactor * 2),
  }
});
      
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isGenerating, trafficConfig, networkState]);
  
  const startTraffic = () => {
    setIsGenerating(true);
    addEvent({
      type: 'info',
      severity: 'info',
      title: 'Traffic Generator Started',
      description: `Generating ${trafficConfig.packetsPerSecond.toLocaleString()} packets/sec with ${trafficConfig.trafficPattern} pattern`,
    });
  };
  
  const stopTraffic = () => {
    setIsGenerating(false);
    addEvent({
      type: 'info',
      severity: 'info',
      title: 'Traffic Generator Stopped',
      description: `Total packets sent: ${stats.totalPacketsSent.toLocaleString()}`,
    });
  };
  
  const resetStats = () => {
    setStats({
      totalPacketsSent: 0,
      totalBytesSent: 0,
      currentPPS: 0,
      averageLatency: 0,
      droppedPackets: 0,
    });
  };
  
  const formatBytes = (bytes) => {
    if (bytes >= 1e12) return (bytes / 1e12).toFixed(2) + ' TB';
    if (bytes >= 1e9) return (bytes / 1e9).toFixed(2) + ' GB';
    if (bytes >= 1e6) return (bytes / 1e6).toFixed(2) + ' MB';
    if (bytes >= 1e3) return (bytes / 1e3).toFixed(2) + ' KB';
    return bytes + ' B';
  };
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <motion.div 
            className={`p-2 rounded-lg ${isGenerating ? 'bg-neon-green/20' : 'bg-neon-blue/20'}`}
            animate={isGenerating ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <Send className={`w-5 h-5 ${isGenerating ? 'text-neon-green' : 'text-neon-blue'}`} />
          </motion.div>
          <div>
            <h2 className="text-lg font-semibold text-white">Traffic Generator</h2>
            <p className="text-xs text-gray-500">Packet injection & load simulation</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {isGenerating ? (
            <button
              onClick={stopTraffic}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neon-red/20 text-neon-red border border-neon-red/30 hover:bg-neon-red/30 transition-all"
            >
              <Square className="w-4 h-4" />
              <span className="text-sm">Stop</span>
            </button>
          ) : (
            <button
              onClick={startTraffic}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neon-green/20 text-neon-green border border-neon-green/30 hover:bg-neon-green/30 transition-all"
            >
              <Play className="w-4 h-4" />
              <span className="text-sm">Start</span>
            </button>
          )}
          <button
            onClick={resetStats}
            className="px-4 py-2 rounded-lg bg-dark-700/50 text-gray-400 hover:text-white border border-gray-700/50 hover:border-gray-600 transition-all text-sm"
          >
            Reset Stats
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traffic Configuration */}
        <div className="space-y-4">
          <div className="text-sm text-gray-400 font-medium">Traffic Configuration</div>
          
          {/* Packets per Second */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Packets per Second</span>
              <span className="text-white font-mono">{trafficConfig.packetsPerSecond.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={1000}
              max={100000}
              step={1000}
              value={trafficConfig.packetsPerSecond}
              onChange={(e) => setTrafficConfig({ ...trafficConfig, packetsPerSecond: parseInt(e.target.value) })}
              className="w-full h-2 bg-dark-600 rounded-full appearance-none cursor-pointer accent-neon-blue"
            />
            <div className="flex justify-between text-xs text-gray-600">
              <span>1K</span>
              <span>100K</span>
            </div>
          </div>
          
          {/* Packet Size */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Packet Size</span>
              <span className="text-white font-mono">{trafficConfig.packetSize} bytes</span>
            </div>
            <input
              type="range"
              min={64}
              max={9000}
              step={64}
              value={trafficConfig.packetSize}
              onChange={(e) => setTrafficConfig({ ...trafficConfig, packetSize: parseInt(e.target.value) })}
              className="w-full h-2 bg-dark-600 rounded-full appearance-none cursor-pointer accent-neon-blue"
            />
            <div className="flex justify-between text-xs text-gray-600">
              <span>64B (min)</span>
              <span>9000B (jumbo)</span>
            </div>
          </div>
          
          {/* Traffic Pattern */}
          <div className="space-y-2">
            <span className="text-sm text-gray-400">Traffic Pattern</span>
            <div className="grid grid-cols-4 gap-2">
              {['constant', 'sinusoidal', 'random', 'bursty'].map((pattern) => (
                <button
                  key={pattern}
                  onClick={() => setTrafficConfig({ ...trafficConfig, trafficPattern: pattern })}
                  className={`px-3 py-2 rounded-lg text-xs capitalize transition-all ${
                    trafficConfig.trafficPattern === pattern
                      ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/50'
                      : 'bg-dark-700/50 text-gray-400 border border-gray-700/50 hover:border-gray-600'
                  }`}
                >
                  {pattern}
                </button>
              ))}
            </div>
          </div>
          
          {/* QoS Class */}
          <div className="space-y-2">
            <span className="text-sm text-gray-400">QoS Class</span>
            <div className="grid grid-cols-4 gap-2">
              {[
                { key: 'best-effort', label: 'Best Effort' },
                { key: 'voice', label: 'Voice' },
                { key: 'video', label: 'Video' },
                { key: 'critical', label: 'Critical' },
              ].map((qos) => (
                <button
                  key={qos.key}
                  onClick={() => setTrafficConfig({ ...trafficConfig, qosClass: qos.key })}
                  className={`px-3 py-2 rounded-lg text-xs transition-all ${
                    trafficConfig.qosClass === qos.key
                      ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50'
                      : 'bg-dark-700/50 text-gray-400 border border-gray-700/50 hover:border-gray-600'
                  }`}
                >
                  {qos.label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Protocol Mix */}
          <div className="space-y-3 p-3 bg-dark-700/30 rounded-lg">
            <span className="text-sm text-gray-400">Protocol Mix</span>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(trafficConfig.protocolMix).map(([protocol, percentage]) => (
                <div key={protocol} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500 uppercase">{protocol}</span>
                    <span className="text-white font-mono">{percentage}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={percentage}
                    onChange={(e) => setTrafficConfig({
                      ...trafficConfig,
                      protocolMix: { ...trafficConfig.protocolMix, [protocol]: parseInt(e.target.value) }
                    })}
                    className="w-full h-1 bg-dark-600 rounded-full appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Live Statistics */}
        <div className="space-y-4">
          <div className="text-sm text-gray-400 font-medium">Live Statistics</div>
          
          {/* Current PPS Gauge */}
          <div className="bg-dark-700/30 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Current Rate</span>
              <motion.div
                className={`w-2 h-2 rounded-full ${isGenerating ? 'bg-neon-green' : 'bg-gray-600'}`}
                animate={isGenerating ? { opacity: [1, 0.5, 1] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
            </div>
            <div className="text-3xl font-mono font-bold text-white">
              {stats.currentPPS.toLocaleString()}
              <span className="text-sm text-gray-500 ml-2">pps</span>
            </div>
            <div className="mt-2 h-2 bg-dark-600 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-neon-blue to-neon-green rounded-full"
                animate={{ width: `${(stats.currentPPS / trafficConfig.packetsPerSecond) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-dark-700/30 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                <Package className="w-3 h-3" />
                Total Packets
              </div>
              <div className="text-lg font-mono text-white">
                {stats.totalPacketsSent.toLocaleString()}
              </div>
            </div>
            
            <div className="bg-dark-700/30 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                <ArrowUpDown className="w-3 h-3" />
                Total Data
              </div>
              <div className="text-lg font-mono text-white">
                {formatBytes(stats.totalBytesSent)}
              </div>
            </div>
            
            <div className="bg-dark-700/30 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                <Clock className="w-3 h-3" />
                Avg Latency
              </div>
              <div className="text-lg font-mono text-neon-blue">
                {stats.averageLatency.toFixed(2)} <span className="text-xs">ms</span>
              </div>
            </div>
            
            <div className="bg-dark-700/30 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                <Activity className="w-3 h-3" />
                Dropped
              </div>
              <div className={`text-lg font-mono ${stats.droppedPackets > 0 ? 'text-neon-red' : 'text-neon-green'}`}>
                {stats.droppedPackets.toLocaleString()}
              </div>
            </div>
          </div>
          
          {/* Throughput Calculation */}
          <div className="bg-gradient-to-r from-neon-blue/10 to-neon-green/10 rounded-xl p-4 border border-neon-blue/20">
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
              <Zap className="w-4 h-4 text-neon-blue" />
              Calculated Throughput
            </div>
            <div className="text-2xl font-mono font-bold text-white">
              {((stats.currentPPS * trafficConfig.packetSize * 8) / 1e9).toFixed(3)}
              <span className="text-sm text-gray-500 ml-2">Gbps</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Based on {stats.currentPPS.toLocaleString()} pps × {trafficConfig.packetSize} bytes
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrafficGeneratorPanel;
