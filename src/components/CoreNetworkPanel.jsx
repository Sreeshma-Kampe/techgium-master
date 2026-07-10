import React from 'react';
import { motion } from 'framer-motion';
import { Server, Database, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const LoadGauge = ({ label, value, icon: Icon }) => {
  const getColor = () => {
    if (value < 50) return '#00ff88';
    if (value < 75) return '#ffa502';
    return '#ff4757';
  };
  
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (value / 100) * circumference;
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 transform -rotate-90">
          <circle
            cx="48"
            cy="48"
            r="40"
            stroke="#1a1a25"
            strokeWidth="8"
            fill="none"
          />
          <motion.circle
            cx="48"
            cy="48"
            r="40"
            stroke={getColor()}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5 }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Icon className="w-4 h-4 text-gray-500 mb-1" />
          <span className="text-lg font-mono font-bold text-white">{value.toFixed(0)}%</span>
        </div>
      </div>
      <span className="text-xs text-gray-400 mt-2">{label}</span>
    </div>
  );
};

const CoreMetric = ({ label, value, unit, status }) => {
  const getStatusIcon = () => {
    if (status === 'good') return <CheckCircle2 className="w-4 h-4 text-neon-green" />;
    if (status === 'warning') return <AlertCircle className="w-4 h-4 text-neon-amber" />;
    return <AlertCircle className="w-4 h-4 text-neon-red" />;
  };
  
  return (
    <div className="bg-dark-700/50 rounded-xl p-4 flex items-center justify-between">
      <div>
        <div className="text-xs text-gray-500 mb-1">{label}</div>
        <div className="text-lg font-mono text-white">
          {typeof value === 'number' ? value.toFixed(value < 10 ? 2 : 1) : value}
          <span className="text-sm text-gray-500 ml-1">{unit}</span>
        </div>
      </div>
      {getStatusIcon()}
    </div>
  );
};

const CoreNetworkPanel = () => {
  const { networkState } = useNetworkStore();
  const { core } = networkState;
  
  const getLatencyStatus = (val) => val < 5 ? 'good' : val < 10 ? 'warning' : 'critical';
  const getSuccessStatus = (val) => val > 99.5 ? 'good' : val > 99 ? 'warning' : 'critical';
  const getDropStatus = (val) => val < 0.05 ? 'good' : val < 0.5 ? 'warning' : 'critical';
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-purple-500/10">
          <Server className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">5G Core Network (5GC)</h2>
          <p className="text-xs text-gray-500">AMF • SMF • UPF Control Plane</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Network Function Loads */}
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-300 mb-4">
            <Database className="w-4 h-4 text-purple-400" />
            Network Function Load
          </div>
          
          <div className="flex justify-around items-center bg-dark-700/30 rounded-xl p-4">
            <LoadGauge label="AMF Load" value={core.amfLoad} icon={Server} />
            <LoadGauge label="SMF Load" value={core.smfLoad} icon={Server} />
            <div className="flex flex-col items-center">
              <div className="text-2xl font-mono font-bold text-neon-blue">
                {core.upfThroughput.toFixed(1)}
              </div>
              <span className="text-sm text-gray-500">Gbps</span>
              <span className="text-xs text-gray-400 mt-1">UPF Throughput</span>
            </div>
          </div>
        </div>
        
        {/* Performance Metrics */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-gray-300 mb-2">
            <Clock className="w-4 h-4 text-purple-400" />
            Performance Metrics
          </div>
          
          <CoreMetric
            label="Session Setup Success Rate"
            value={core.sessionSetupSuccessRate}
            unit="%"
            status={getSuccessStatus(core.sessionSetupSuccessRate)}
          />
          
          <div className="grid grid-cols-2 gap-3">
            <CoreMetric
              label="Control Plane Latency"
              value={core.controlPlaneLatency}
              unit="ms"
              status={getLatencyStatus(core.controlPlaneLatency)}
            />
            <CoreMetric
              label="User Plane Latency"
              value={core.userPlaneLatency}
              unit="ms"
              status={getLatencyStatus(core.userPlaneLatency)}
            />
          </div>
          
          <CoreMetric
            label="Packet Drop Rate"
            value={core.packetDropRate}
            unit="%"
            status={getDropStatus(core.packetDropRate)}
          />
        </div>
      </div>
    </div>
  );
};

export default CoreNetworkPanel;
