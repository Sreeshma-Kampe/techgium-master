import React from 'react';
import { motion } from 'framer-motion';
import { 
  Layers,
  Database,
  Brain,
  Settings,
  Monitor,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const ArchitectureLayer = ({ icon: Icon, name, description, status, color }) => {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg bg-dark-700/30 border ${color}`}>
      <div className={`p-2 rounded-lg ${color.replace('border', 'bg').replace('/30', '/10')}`}>
        <Icon className={`w-4 h-4 ${color.replace('border-', 'text-').replace('/30', '')}`} />
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-white">{name}</div>
        <div className="text-xs text-gray-500">{description}</div>
      </div>
      <div className="flex items-center gap-1 text-xs">
        <CheckCircle className={`w-3 h-3 ${status === 'active' ? 'text-neon-green' : 'text-gray-500'}`} />
        <span className={status === 'active' ? 'text-neon-green' : 'text-gray-500'}>
          {status === 'active' ? 'Active' : 'Ready'}
        </span>
      </div>
    </div>
  );
};

const ArchitecturePanel = () => {
  const layers = [
    { 
      icon: Database, 
      name: 'Telemetry Layer', 
      description: 'Currently simulated • O-RAN/3GPP/Prometheus ready',
      status: 'active',
      color: 'border-neon-blue/30'
    },
    { 
      icon: Brain, 
      name: 'Prediction Layer', 
      description: 'Rule-based • ML model integration ready',
      status: 'active',
      color: 'border-purple-500/30'
    },
    { 
      icon: Settings, 
      name: 'Decision Layer', 
      description: 'Policy engine • RL-ready architecture',
      status: 'active',
      color: 'border-neon-green/30'
    },
    { 
      icon: Layers, 
      name: 'Control Layer', 
      description: 'xNF/Orchestrator APIs • K8s integration',
      status: 'ready',
      color: 'border-neon-amber/30'
    },
    { 
      icon: Monitor, 
      name: 'UI Layer', 
      description: 'This interface • Real-time visualization',
      status: 'active',
      color: 'border-cyan-500/30'
    },
  ];
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-gradient-to-br from-neon-blue/20 to-purple-500/20">
          <Layers className="w-5 h-5 text-neon-blue" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">System Architecture</h2>
          <p className="text-xs text-gray-500">AI-Ready Layered Design</p>
        </div>
      </div>
      
      <div className="space-y-2 mb-4">
        {layers.map((layer, index) => (
          <React.Fragment key={layer.name}>
            <ArchitectureLayer {...layer} />
            {index < layers.length - 1 && (
              <div className="flex justify-center">
                <ArrowRight className="w-4 h-4 text-gray-600 rotate-90" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
      
      <div className="p-4 bg-gradient-to-r from-neon-blue/5 to-purple-500/5 rounded-xl border border-neon-blue/20">
        <p className="text-xs text-gray-400 leading-relaxed">
          <span className="text-neon-blue font-medium">Architecture Note:</span> The simulation engine can be replaced with real-time telemetry from O-RAN, 3GPP, Prometheus, and Kubernetes APIs without changing the AI or control logic.
        </p>
      </div>
    </div>
  );
};

export default ArchitecturePanel;
