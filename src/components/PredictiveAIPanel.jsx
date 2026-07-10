import React from 'react';
import { motion } from 'framer-motion';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  AlertTriangle,
  Clock,
  Target,
  Lightbulb,
  ChevronRight
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Area, AreaChart } from 'recharts';


const attackToNetworkMap = {
  normal: "Healthy Network Behavior",
  neptune: "High Traffic Flood (Congestion Risk)",
  smurf: "Distributed Load Surge",
  back: "Service Disruption Pattern",
  teardrop: "Packet Fragmentation Issue",
  buffer_overflow: "Abnormal System Behavior",
};

// Generate prediction data
const generatePredictionData = (currentValue, trend) => {
  const data = [];
  let value = currentValue;
  
  for (let i = 0; i <= 5; i++) {
    data.push({
      minute: i,
      value: value,
      predicted: i > 0,
    });
    
    if (trend === 'increasing') {
      value *= 1.08 + Math.random() * 0.05;
    } else if (trend === 'decreasing') {
      value *= 0.92 + Math.random() * 0.05;
    } else {
      value *= 0.98 + Math.random() * 0.04;
    }
  }
  
  return data;
};

const TrendIndicator = ({ trend, label }) => {
  const getConfig = () => {
    switch (trend) {
      case 'increasing':
        return { icon: TrendingUp, color: 'text-neon-red', bg: 'bg-neon-red/10', text: 'Increasing' };
      case 'decreasing':
        return { icon: TrendingDown, color: 'text-neon-green', bg: 'bg-neon-green/10', text: 'Decreasing' };
      default:
        return { icon: Minus, color: 'text-gray-400', bg: 'bg-gray-400/10', text: 'Stable' };
    }
  };
  
  const config = getConfig();
  const Icon = config.icon;
  
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${config.bg}`}>
      <Icon className={`w-4 h-4 ${config.color}`} />
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className={`text-sm font-semibold ${config.color}`}>{config.text}</div>
      </div>
    </div>
  );
};

const PredictiveAIPanel = () => {
  const { networkState, predictions } = useNetworkStore();
  
  const latencyData = generatePredictionData(networkState.global.overallLatency, predictions.latencyTrend);
  const throughputData = generatePredictionData(networkState.global.aggregateThroughput, predictions.throughputTrend);
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-6">
        <motion.div 
          className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Brain className="w-5 h-5 text-purple-400" />
        </motion.div>
        <div>
          <h2 className="text-lg font-semibold text-white">Predictive AI Engine</h2>
          <p className="text-xs text-gray-500">Next 5 Minutes Forecast • Core Differentiator</p>
        </div>
        <div className="ml-auto px-3 py-1 bg-purple-500/10 rounded-full">
          <span className="text-xs text-purple-400">AI Active</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prediction Charts */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <TrendIndicator trend={predictions.latencyTrend} label="Latency Trend" />
            <TrendIndicator trend={predictions.throughputTrend} label="Throughput Trend" />
          </div>
          
          {/* Latency Chart */}
          <div className="bg-dark-700/30 rounded-xl p-4">
            <div className="text-xs text-gray-500 mb-2">Latency Prediction (5 min)</div>
            <ResponsiveContainer width="100%" height={100}>
              <AreaChart data={latencyData}>
                <defs>
                  <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff4757" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ff4757" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="minute" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#666', fontSize: 10 }}
                  tickFormatter={(v) => `+${v}m`}
                />
                <YAxis hide domain={['auto', 'auto']} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#ff4757"
                  strokeWidth={2}
                  fill="url(#latencyGradient)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          {/* SLA Risk */}
          <div className="bg-dark-700/30 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">SLA Risk Probability</span>
              <span className={`text-lg font-mono font-bold ${
                predictions.slaRiskProbability < 10 ? 'text-neon-green' :
                predictions.slaRiskProbability < 30 ? 'text-neon-amber' : 'text-neon-red'
              }`}>
                {predictions.slaRiskProbability.toFixed(1)}%
              </span>
            </div>
            <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  predictions.slaRiskProbability < 10 ? 'bg-neon-green' :
                  predictions.slaRiskProbability < 30 ? 'bg-neon-amber' : 'bg-neon-red'
                }`}
                animate={{ width: `${Math.min(100, predictions.slaRiskProbability)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>
        
        {/* Risk Detection */}
        <div className="space-y-4">
          {/* Detected Risk */}
          <div className={`rounded-xl p-4 ${
            predictions.detectedRisk 
              ? 'bg-gradient-to-r from-neon-red/20 to-neon-amber/10 border border-neon-red/30'
              : 'bg-dark-700/30 border border-gray-700/30'
          }`}>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className={`w-5 h-5 ${predictions.detectedRisk ? 'text-neon-red' : 'text-gray-500'}`} />
              <span className="text-sm font-semibold text-white">Detected Risk</span>
            </div>
            
            {predictions.detectedRisk ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2"
              >
                <p className="text-sm text-neon-amber">{predictions.detectedRisk}</p>
                {predictions.timeToIssue && (
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    Time to impact: {Math.floor(predictions.timeToIssue / 60)}m {predictions.timeToIssue % 60}s
                  </div>
                )}
              </motion.div>
            ) : (
              <p className="text-sm text-gray-500">No immediate risks detected</p>
            )}
          </div>
          
          {/* Root Cause */}
          <div className="bg-dark-700/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-purple-400" />
              <span className="text-sm font-semibold text-white">Root Cause Hypothesis</span>
            </div>
            
            {predictions.rootCause ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start gap-2"
              >
                <ChevronRight className="w-4 h-4 text-purple-400 mt-0.5" />
                <p className="text-sm text-gray-300">{predictions.rootCause}</p>
              </motion.div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                  <span>RAN congestion</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                  <span>UPF overload</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                  <span>xNF resource saturation</span>
                </div>
              </div>
            )}
          </div>
          
          {/* AI Intelligence Note */}
          <div className="flex items-start gap-2 p-3 bg-purple-500/5 rounded-lg border border-purple-500/20">
            <Lightbulb className="w-4 h-4 text-purple-400 mt-0.5" />
            <p className="text-xs text-gray-400">
              AI predictions are generated using rule-based logic, ready for ML model integration via the Prediction Layer API.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictiveAIPanel;
