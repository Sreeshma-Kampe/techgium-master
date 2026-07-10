import React from 'react';
import { motion } from 'framer-motion';
import { Radio, Signal, Wifi, ArrowLeftRight, Activity } from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const RANMetric = ({ label, value, unit, min, max, warning, critical }) => {
  const percentage = ((value - min) / (max - min)) * 100;
  const getColor = () => {
    if (critical && (value >= critical || (critical < warning && value <= critical))) return 'bg-neon-red';
    if (warning && (value >= warning || (warning < critical && value <= warning))) return 'bg-neon-amber';
    return 'bg-neon-green';
  };
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-400">{label}</span>
        <span className="text-sm font-mono text-white">
          {typeof value === 'number' ? value.toFixed(value < 10 ? 2 : 1) : value}
          <span className="text-gray-500 ml-1">{unit}</span>
        </span>
      </div>
      <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${getColor()} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};

const PRBUtilization = ({ ul, dl }) => {
  return (
    <div className="bg-dark-700/50 rounded-xl p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-300">
        <Activity className="w-4 h-4 text-neon-blue" />
        PRB Utilization
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Uplink</span>
            <span className="text-white font-mono">{ul.toFixed(1)}%</span>
          </div>
          <div className="h-20 bg-dark-600 rounded-lg overflow-hidden flex items-end justify-center p-2">
            <motion.div
              className="w-full bg-gradient-to-t from-neon-blue to-neon-green rounded"
              animate={{ height: `${ul}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Downlink</span>
            <span className="text-white font-mono">{dl.toFixed(1)}%</span>
          </div>
          <div className="h-20 bg-dark-600 rounded-lg overflow-hidden flex items-end justify-center p-2">
            <motion.div
              className="w-full bg-gradient-to-t from-neon-amber to-neon-red rounded"
              animate={{ height: `${dl}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const RANPanel = () => {
  const { networkState } = useNetworkStore();
  const { ran } = networkState;
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-neon-green/10">
          <Radio className="w-5 h-5 text-neon-green" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">RAN Digital Twin</h2>
          <p className="text-xs text-gray-500">Radio Access Network Metrics</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Signal Quality Metrics */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-300 mb-2">
            <Signal className="w-4 h-4 text-neon-blue" />
            Signal Quality
          </div>
          
          <RANMetric
            label="RSRP"
            value={ran.rsrp}
            unit="dBm"
            min={-120}
            max={-60}
            warning={-100}
            critical={-110}
          />
          
          <RANMetric
            label="RSRQ"
            value={ran.rsrq}
            unit="dB"
            min={-20}
            max={-3}
            warning={-15}
            critical={-18}
          />
          
          <RANMetric
            label="SINR"
            value={ran.sinr}
            unit="dB"
            min={0}
            max={30}
            warning={10}
            critical={5}
          />
          
          <RANMetric
            label="Interference Level"
            value={ran.interferenceLevel}
            unit="dBm"
            min={-120}
            max={-80}
            warning={-95}
            critical={-90}
          />
        </div>
        
        {/* PRB & Performance */}
        <div className="space-y-4">
          <PRBUtilization ul={ran.prbUtilizationUL} dl={ran.prbUtilizationDL} />
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-dark-700/50 rounded-xl p-3">
              <div className="text-xs text-gray-500 mb-1">Cell Throughput</div>
              <div className="text-lg font-mono text-white">
                {ran.cellThroughput.toFixed(2)} <span className="text-sm text-gray-500">Gbps</span>
              </div>
            </div>
            
            <div className="bg-dark-700/50 rounded-xl p-3">
              <div className="text-xs text-gray-500 mb-1">Handover Success</div>
              <div className={`text-lg font-mono ${ran.handoverSuccessRate > 97 ? 'text-neon-green' : ran.handoverSuccessRate > 94 ? 'text-neon-amber' : 'text-neon-red'}`}>
                {ran.handoverSuccessRate.toFixed(1)}%
              </div>
            </div>
          </div>
          
          <div className="bg-dark-700/50 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-neon-blue" />
              <span className="text-sm text-gray-400">Mobility Events/min</span>
            </div>
            <span className="text-lg font-mono text-white">{ran.mobilityEventsPerMin}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RANPanel;
