import React from 'react';
import { motion } from 'framer-motion';
import { 
  Cpu, 
  HardDrive, 
  RefreshCw, 
  Scale, 
  Network,
  Server,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';

const StatusBadge = ({ status }) => {
  const getConfig = () => {
    switch (status) {
      case 'normal':
        return { icon: CheckCircle, color: 'text-neon-green', bg: 'bg-neon-green/10', text: 'Normal' };
      case 'warning':
        return { icon: AlertTriangle, color: 'text-neon-amber', bg: 'bg-neon-amber/10', text: 'Warning' };
      case 'critical':
        return { icon: XCircle, color: 'text-neon-red', bg: 'bg-neon-red/10', text: 'Critical' };
      default:
        return { icon: CheckCircle, color: 'text-gray-500', bg: 'bg-gray-500/10', text: 'Unknown' };
    }
  };

  const config = getConfig();
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${config.bg}`}>
      <Icon className={`w-3 h-3 ${config.color}`} />
      <span className={`text-xs ${config.color}`}>{config.text}</span>
    </div>
  );
};

const XNFCard = ({ name, metrics }) => {

  const cpuValue = Math.min(100, Math.max(0, metrics.cpu));
  const memoryValue = Math.min(100, Math.max(0, metrics.memory));

  // ✅ FIXED: CPU color logic
  const cpuColorClass =
    cpuValue > 85 ? 'bg-neon-red' :
    cpuValue > 70 ? 'bg-neon-amber' :
    'bg-neon-green';

  const getStatus = () => {
    if (metrics.cpu > 85 || metrics.memory > 85) return 'critical';
    if (metrics.cpu > 70 || metrics.memory > 70) return 'warning';
    return 'normal';
  };

  const status = getStatus();

  return (
    <motion.div
      className={`bg-dark-700/50 rounded-xl p-4 border ${
        status === 'critical' ? 'border-neon-red/30' : 
        status === 'warning' ? 'border-neon-amber/30' : 'border-gray-700/30'
      }`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Server className={`w-4 h-4 ${
            status === 'critical' ? 'text-neon-red' : 
            status === 'warning' ? 'text-neon-amber' : 'text-neon-blue'
          }`} />
          <span className="font-semibold text-white uppercase">{name}</span>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="space-y-3">

        {/* CPU */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500 flex items-center gap-1">
              <Cpu className="w-3 h-3" /> CPU
            </span>
            <span className={`font-mono ${metrics.cpu > 80 ? 'text-neon-red' : 'text-white'}`}>
              {cpuValue.toFixed(0)}%
            </span>
          </div>
          <div className="h-1.5 bg-dark-600 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${cpuColorClass}`}
              animate={{ width: `${cpuValue}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Memory */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500 flex items-center gap-1">
              <HardDrive className="w-3 h-3" /> Memory
            </span>
            <span className={`font-mono ${metrics.memory > 80 ? 'text-neon-red' : 'text-white'}`}>
              {memoryValue.toFixed(0)}%
            </span>
          </div>
          <div className="h-1.5 bg-dark-600 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${
                memoryValue > 85 ? 'bg-neon-red' :
                memoryValue > 70 ? 'bg-neon-amber' :
                'bg-neon-green'
              }`}
              animate={{ width: `${memoryValue}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-700/50">
          <div className="text-center">
            <RefreshCw className="w-3 h-3 text-gray-500 mx-auto mb-1" />
            <div className="text-xs font-mono text-white">{metrics.podRestarts}</div>
            <div className="text-[10px] text-gray-500">Restarts</div>
          </div>
          <div className="text-center">
            <Scale className="w-3 h-3 text-gray-500 mx-auto mb-1" />
            <div className="text-xs font-mono text-white">{metrics.scalingEvents}</div>
            <div className="text-[10px] text-gray-500">Scaled</div>
          </div>
          <div className="text-center">
            <Network className="w-3 h-3 text-gray-500 mx-auto mb-1" />
            <div className="text-xs font-mono text-white">{metrics.networkIO.toFixed(1)}</div>
            <div className="text-[10px] text-gray-500">Net I/O</div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};

const ClusterMetrics = ({ cluster }) => {
  return (
    <div className="bg-dark-700/30 rounded-xl p-4">
      <div className="flex items-center gap-2 text-sm text-gray-300 mb-4">
        <Network className="w-4 h-4 text-cyan-400" />
        Kubernetes Cluster Health
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className={`text-2xl font-mono font-bold ${
            cluster.nodePressure > 70 ? 'text-neon-red' : 
            cluster.nodePressure > 50 ? 'text-neon-amber' : 'text-neon-green'
          }`}>
            {cluster.nodePressure.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500 mt-1">Node Pressure</div>
        </div>

        <div className="text-center">
          <div className={`text-2xl font-mono font-bold ${
            cluster.kubernetesHealth > 95 ? 'text-neon-green' : 
            cluster.kubernetesHealth > 80 ? 'text-neon-amber' : 'text-neon-red'
          }`}>
            {cluster.kubernetesHealth.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500 mt-1">K8s Health</div>
        </div>

        <div className="text-center">
          <div className={`text-2xl font-mono font-bold ${
            cluster.serviceMeshLatency < 3 ? 'text-neon-green' : 
            cluster.serviceMeshLatency < 5 ? 'text-neon-amber' : 'text-neon-red'
          }`}>
            {cluster.serviceMeshLatency.toFixed(1)}
          </div>
          <div className="text-xs text-gray-500 mt-1">Mesh Latency (ms)</div>
        </div>
      </div>
    </div>
  );
};

const XNFPanel = () => {
  const { networkState } = useNetworkStore();
  const { xnf, cluster } = networkState;

  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-cyan-500/10">
          <Cpu className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">xNF / Cloud Infrastructure</h2>
          <p className="text-xs text-gray-500">Network Functions & Kubernetes Cluster</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {Object.entries(xnf).map(([name, metrics]) => (
          <XNFCard key={name} name={name} metrics={metrics} />
        ))}
      </div>

      <ClusterMetrics cluster={cluster} />
    </div>
  );
};

export default XNFPanel;