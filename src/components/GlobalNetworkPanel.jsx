import React from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Zap, 
  AlertTriangle, 
  Users, 
  CheckCircle,
  Brain,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const MetricCard = ({ icon: Icon, label, value, unit, trend, status }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'good': return 'text-neon-green border-neon-green/30 bg-neon-green/5';
      case 'warning': return 'text-neon-amber border-neon-amber/30 bg-neon-amber/5';
      case 'critical': return 'text-neon-red border-neon-red/30 bg-neon-red/5';
      default: return 'text-neon-blue border-neon-blue/30 bg-neon-blue/5';
    }
  };
  
  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend === 'up') return <TrendingUp className="w-3 h-3 text-neon-green" />;
    if (trend === 'down') return <TrendingDown className="w-3 h-3 text-neon-red" />;
    return <Minus className="w-3 h-3 text-gray-500" />;
  };
  
  return (
    <motion.div
      className={`gradient-border p-4 rounded-xl ${getStatusColor()} panel-hover`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start justify-between mb-2">
        <Icon className="w-5 h-5 opacity-70" />
        {getTrendIcon()}
      </div>
      <div className="space-y-1">
        <motion.div 
          className="text-2xl font-bold font-mono"
          key={value}
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          {typeof value === 'number' ? value.toFixed(value < 10 ? 2 : 1) : value}
          <span className="text-sm font-normal opacity-60 ml-1">{unit}</span>
        </motion.div>
        <div className="text-xs text-gray-400">{label}</div>
      </div>
    </motion.div>
  );
};

const GlobalNetworkPanel = () => {
  const { networkState, predictions } = useNetworkStore();
  const { global } = networkState;
  
  const getLatencyStatus = (val) => val < 15 ? 'good' : val < 25 ? 'warning' : 'critical';
  const getPacketLossStatus = (val) => val < 0.1 ? 'good' : val < 1 ? 'warning' : 'critical';
  const getSLAStatus = (val) => val > 98 ? 'good' : val > 95 ? 'warning' : 'critical';
  const getConfidenceStatus = (val) => val > 90 ? 'good' : val > 75 ? 'warning' : 'critical';
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-neon-blue/10">
          <Activity className="w-5 h-5 text-neon-blue" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Global Network State</h2>
          <p className="text-xs text-gray-500">Real-time KPIs • Auto-updating every 2-3s</p>
        </div>
        <motion.div
          className="ml-auto w-2 h-2 rounded-full bg-neon-green"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <MetricCard
          icon={Activity}
          label="Overall Latency"
          value={global.overallLatency}
          unit="ms"
          trend={predictions.latencyTrend === 'increasing' ? 'up' : predictions.latencyTrend === 'decreasing' ? 'down' : null}
          status={getLatencyStatus(global.overallLatency)}
        />
        <MetricCard
          icon={Zap}
          label="Aggregate Throughput"
          value={global.aggregateThroughput}
          unit="Gbps"
          trend={predictions.throughputTrend === 'increasing' ? 'up' : predictions.throughputTrend === 'decreasing' ? 'down' : null}
          status="good"
        />
        <MetricCard
          icon={AlertTriangle}
          label="Packet Loss"
          value={global.packetLoss}
          unit="%"
          status={getPacketLossStatus(global.packetLoss)}
        />
        <MetricCard
          icon={Users}
          label="Active UEs"
          value={global.activeUEs}
          unit=""
          status="good"
        />
        <MetricCard
          icon={CheckCircle}
          label="SLA Compliance"
          value={global.slaCompliance}
          unit="%"
          status={getSLAStatus(global.slaCompliance)}
        />
        <MetricCard
          icon={Brain}
          label="AI Confidence"
          value={global.aiConfidence}
          unit="%"
          status={getConfidenceStatus(global.aiConfidence)}
        />
      </div>
    </div>
  );
};

export default GlobalNetworkPanel;
