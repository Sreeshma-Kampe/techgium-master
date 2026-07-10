import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  SlidersHorizontal, 
  Users, 
  Activity, 
  Radio,
  Server,
  Layers,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Play,
  Pause,
  Gauge,
  Wifi,
  Signal,
  Database,
  Cpu,
  Zap,
  Save,
  Upload
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';
// const { applyPreset } = useNetworkStore();

// Slider Component
const ControlSlider = ({ 
  label, 
  value, 
  onChange, 
  min, 
  max, 
  step = 1, 
  unit = '', 
  icon: Icon,
  color = 'neon-blue',
  description
}) => {
  const percentage = ((value - min) / (max - min)) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Icon && <Icon className={`w-4 h-4 text-${color}`} />}
          <span className="text-sm text-gray-300">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value) || min)}
            min={min}
            max={max}
            step={step}
            className="w-20 px-2 py-1 text-right text-sm font-mono bg-dark-700 border border-gray-700 rounded text-white focus:border-neon-blue focus:outline-none"
          />
          <span className="text-xs text-gray-500 w-12">{unit}</span>
        </div>
      </div>
      {description && (
        <p className="text-xs text-gray-600">{description}</p>
      )}
      <div className="relative h-2 bg-dark-600 rounded-full overflow-hidden">
        <motion.div
          className={`absolute left-0 top-0 h-full bg-${color} rounded-full`}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.2 }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
      <div className="flex justify-between text-[10px] text-gray-600">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
};

// Collapsible Section
const ControlSection = ({ title, icon: Icon, color, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <div className="border border-gray-700/50 rounded-xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between p-4 bg-dark-700/30 hover:bg-dark-700/50 transition-colors`}
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-${color}/10`}>
            <Icon className={`w-4 h-4 text-${color}`} />
          </div>
          <span className="font-medium text-white">{title}</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-500" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-500" />
        )}
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-4 bg-dark-800/30">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Preset Button
const PresetButton = ({ label, description, onClick, color = 'neon-blue' }) => (
  <button
    onClick={onClick}
    className={`p-3 rounded-lg border border-${color}/30 bg-${color}/5 hover:bg-${color}/10 hover:border-${color}/50 transition-all text-left`}
  >
    <div className={`text-sm font-medium text-${color}`}>{label}</div>
    <div className="text-xs text-gray-500 mt-1">{description}</div>
  </button>
);

const SimulationControlPanel = () => {
  const { 
    networkState, 
    updateNetworkState, 
    isSimulationRunning, 
    toggleSimulation,
    resetNetwork,
    simulationSpeed,
    setSimulationSpeed
  } = useNetworkStore();
  
  // Update handlers - just pass the key/value, causal effects will propagate changes
  const updateGlobal = (key, value) => {
    updateNetworkState({
      global: { [key]: value }
    });
  };
  
  const updateRAN = (key, value) => {
    updateNetworkState({
      ran: { [key]: value }
    });
  };
  
  const updateCore = (key, value) => {
    updateNetworkState({
      core: { [key]: value }
    });
  };
  
  const updateXNF = (nf, key, value) => {
    updateNetworkState({
      xnf: {
        [nf]: { [key]: value }
      }
    });
  };
  
  const updateCluster = (key, value) => {
    updateNetworkState({
      cluster: { [key]: value }
    });
  };
  
  const updateSlice = (slice, key, value) => {
    updateNetworkState({
      slices: {
        [slice]: { [key]: value }
      }
    });
  };
  
  // Presets - only set "driver" parameters, let causal effects compute the rest
 
    const applyPreset = (preset) => {

  let eventData = {};

  switch (preset) {

    case 'normal':
      updateNetworkState({
        global: {
          activeUEs: 8000,
          overallLatency: 10,
          packetLoss: 0.1,
          aggregateThroughput: 900
        },
        ran: {
          interferenceLevel: -120
        },
        core: {
          upfThroughput: 200
        }
      });

      eventData = {
        severity: "info",
        title: "Preset Applied: Normal",
        description: "Healthy baseline network conditions restored"
      };
      break;


    case 'highLoad':
      updateNetworkState({
        global: {
          activeUEs: 25000
        },
        ran: {
          interferenceLevel: -95
        },
        core: {
          upfThroughput: 200
        }
      });

      eventData = {
        severity: "warning",
        title: "Preset Applied: High Load",
        description: "Peak traffic scenario activated"
      };
      break;


    case 'congested':
      updateNetworkState({
        global: {
          activeUEs: 35000
        },
        ran: {
          interferenceLevel: -80
        },
        core: {
          upfThroughput: 180
        }
      });

      eventData = {
        severity: "critical",
        title: "Preset Applied: Congested",
        description: "Network congestion stress simulated"
      };
      break;


    case 'lowLatency':
      updateNetworkState({
        global: {
          activeUEs: 8000
        },
        ran: {
          interferenceLevel: -125
        },
        core: {
          upfThroughput: 200
        }
      });

      eventData = {
        severity: "info",
        title: "Preset Applied: Low Latency",
        description: "URLLC optimized scenario"
      };
      break;


    case 'massiveIoT':
      updateNetworkState({
        global: {
          activeUEs: 50000
        },
        ran: {
          interferenceLevel: -100
        },
        core: {
          upfThroughput: 120
        }
      });

      eventData = {
        severity: "warning",
        title: "Preset Applied: Massive IoT",
        description: "High device density IoT scenario"
      };
      break;

    default:
      return;
  }

  // addEvent({
  //   type: "preset",
  //   severity: eventData.severity,
  //   title: eventData.title,
  //   description: eventData.description
  // });

};



  // const applyPreset = (preset) => {
  //   switch (preset) {
  //     case 'normal':
  //       resetNetwork();
  //       break;
  //     case 'highLoad':
  //       // High user count drives everything else up
  //       updateNetworkState({
  //         global: { activeUEs: 25000 },
  //         ran: { interferenceLevel: -95 },
  //         core: { upfThroughput: 200 }
  //       });
  //       break;
  //     case 'congested':
  //       // Very high UE count + interference = congestion
  //       updateNetworkState({
  //         global: { activeUEs: 35000 },
  //         ran: { interferenceLevel: -80 },
  //         core: { upfThroughput: 180 }
  //       });
  //       break;
  //     case 'lowLatency':
  //       // Low UE count + good signal + high throughput capacity
  //       updateNetworkState({
  //         global: { activeUEs: 8000 },
  //         ran: { interferenceLevel: -125 },
  //         core: { upfThroughput: 200 }
  //       });
  //       break;
  //     case 'massiveIoT':
  //       // Very high UE count (IoT devices) but moderate throughput needs
  //       updateNetworkState({
  //         global: { activeUEs: 50000 },
  //         ran: { interferenceLevel: -100 },
  //         core: { upfThroughput: 120 }
  //       });
  //       break;
  //   }
  // };
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-br from-neon-blue/20 to-neon-green/20">
            <SlidersHorizontal className="w-5 h-5 text-neon-blue" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Simulation Control Panel</h2>
            <p className="text-xs text-gray-500">Virtual Network Simulator Controls</p>
          </div>
        </div>
        
        {/* Simulation Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-dark-700/50 rounded-lg p-2">
            <span className="text-xs text-gray-500">Speed:</span>
            <select
              value={simulationSpeed}
              onChange={(e) => setSimulationSpeed(parseFloat(e.target.value))}
              className="bg-dark-600 border border-gray-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-neon-blue"
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={5}>5x</option>
            </select>
          </div>
          
          <button
            onClick={toggleSimulation}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              isSimulationRunning 
                ? 'bg-neon-amber/20 text-neon-amber border border-neon-amber/30'
                : 'bg-neon-green/20 text-neon-green border border-neon-green/30'
            }`}
          >
            {isSimulationRunning ? (
              <>
                <Pause className="w-4 h-4" />
                <span className="text-sm">Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span className="text-sm">Resume</span>
              </>
            )}
          </button>
          
          <button
            onClick={resetNetwork}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-700/50 text-gray-400 hover:text-white border border-gray-700/50 hover:border-gray-600 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="text-sm">Reset</span>
          </button>
        </div>
      </div>
      
      {/* Quick Presets */}
      <div className="mb-6">
        <div className="text-sm text-gray-400 mb-3">Quick Presets</div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <PresetButton 
            label="Normal" 
            description="Baseline operation" 
            onClick={() => applyPreset('normal')}
            color="neon-green"
          />
          <PresetButton 
            label="High Load" 
            description="Peak traffic" 
            onClick={() => applyPreset('highLoad')}
            color="neon-amber"
          />
          <PresetButton 
            label="Congested" 
            description="Network stress" 
            onClick={() => applyPreset('congested')}
            color="neon-red"
          />
          <PresetButton 
            label="Low Latency" 
            description="URLLC optimized" 
            onClick={() => applyPreset('lowLatency')}
            color="neon-blue"
          />
          <PresetButton 
            label="Massive IoT" 
            description="50K+ devices" 
            onClick={() => applyPreset('massiveIoT')}
            color="purple-400"
          />
        </div>
      </div>
      
      {/* Control Sections */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
        {/* Traffic & UE Controls */}
        <ControlSection title="Traffic & User Equipment" icon={Users} color="neon-green" defaultOpen={true}>
          <ControlSlider
            label="Active UEs (Connected Users)"
            value={networkState.global.activeUEs}
            onChange={(v) => updateGlobal('activeUEs', Math.round(v))}
            min={1000}
            max={100000}
            step={100}
            unit=""
            icon={Users}
            color="neon-green"
            description="Number of user equipment devices connected to the network"
          />
          <ControlSlider
            label="Aggregate Throughput"
            value={networkState.global.aggregateThroughput}
            onChange={(v) => updateGlobal('aggregateThroughput', v)}
            min={100}
            max={2000}
            step={10}
            unit="Gbps"
            icon={Zap}
            color="neon-blue"
          />
          <ControlSlider
            label="Overall Latency"
            value={networkState.global.overallLatency}
            onChange={(v) => updateGlobal('overallLatency', v)}
            min={1}
            max={100}
            step={0.5}
            unit="ms"
            icon={Activity}
            color="neon-amber"
          />
          <ControlSlider
            label="Packet Loss Rate"
            value={networkState.global.packetLoss}
            onChange={(v) => updateGlobal('packetLoss', v)}
            min={0}
            max={10}
            step={0.01}
            unit="%"
            icon={Wifi}
            color="neon-red"
          />
          <ControlSlider
            label="SLA Compliance"
            value={networkState.global.slaCompliance}
            onChange={(v) => updateGlobal('slaCompliance', v)}
            min={50}
            max={100}
            step={0.1}
            unit="%"
            icon={Gauge}
            color="neon-green"
          />
        </ControlSection>
        
        {/* RAN Controls */}
        <ControlSection title="RAN (Radio Access Network)" icon={Radio} color="neon-blue">
          <ControlSlider
            label="RSRP (Reference Signal Received Power)"
            value={networkState.ran.rsrp}
            onChange={(v) => updateRAN('rsrp', v)}
            min={-140}
            max={-40}
            step={1}
            unit="dBm"
            icon={Signal}
            color="neon-blue"
          />
          <ControlSlider
            label="RSRQ (Reference Signal Received Quality)"
            value={networkState.ran.rsrq}
            onChange={(v) => updateRAN('rsrq', v)}
            min={-20}
            max={-3}
            step={0.1}
            unit="dB"
            icon={Signal}
            color="neon-blue"
          />
          <ControlSlider
            label="SINR (Signal to Interference + Noise)"
            value={networkState.ran.sinr}
            onChange={(v) => updateRAN('sinr', v)}
            min={-10}
            max={40}
            step={0.5}
            unit="dB"
            icon={Signal}
            color="neon-green"
          />
          <ControlSlider
            label="PRB Utilization (Uplink)"
            value={networkState.ran.prbUtilizationUL}
            onChange={(v) => updateRAN('prbUtilizationUL', v)}
            min={0}
            max={100}
            step={1}
            unit="%"
            icon={Activity}
            color="neon-amber"
          />
          <ControlSlider
            label="PRB Utilization (Downlink)"
            value={networkState.ran.prbUtilizationDL}
            onChange={(v) => updateRAN('prbUtilizationDL', v)}
            min={0}
            max={100}
            step={1}
            unit="%"
            icon={Activity}
            color="neon-amber"
          />
          <ControlSlider
            label="Cell Throughput"
            value={networkState.ran.cellThroughput}
            onChange={(v) => updateRAN('cellThroughput', v)}
            min={0.1}
            max={10}
            step={0.1}
            unit="Gbps"
            icon={Zap}
            color="neon-green"
          />
          <ControlSlider
            label="Handover Success Rate"
            value={networkState.ran.handoverSuccessRate}
            onChange={(v) => updateRAN('handoverSuccessRate', v)}
            min={80}
            max={100}
            step={0.1}
            unit="%"
            icon={Wifi}
            color="neon-green"
          />
          <ControlSlider
            label="Interference Level"
            value={networkState.ran.interferenceLevel}
            onChange={(v) => updateRAN('interferenceLevel', v)}
            min={-130}
            max={-70}
            step={1}
            unit="dBm"
            icon={Signal}
            color="neon-red"
          />
          <ControlSlider
            label="Mobility Events per Minute"
            value={networkState.ran.mobilityEventsPerMin}
            onChange={(v) => updateRAN('mobilityEventsPerMin', Math.round(v))}
            min={10}
            max={500}
            step={5}
            unit=""
            icon={Activity}
            color="neon-blue"
          />
        </ControlSection>
        
        {/* Core Network Controls */}
        <ControlSection title="5G Core Network (5GC)" icon={Server} color="purple-400">
          <ControlSlider
            label="AMF Load"
            value={networkState.core.amfLoad}
            onChange={(v) => updateCore('amfLoad', v)}
            min={0}
            max={100}
            step={1}
            unit="%"
            icon={Server}
            color="purple-400"
          />
          <ControlSlider
            label="SMF Load"
            value={networkState.core.smfLoad}
            onChange={(v) => updateCore('smfLoad', v)}
            min={0}
            max={100}
            step={1}
            unit="%"
            icon={Server}
            color="purple-400"
          />
          <ControlSlider
            label="UPF Throughput"
            value={networkState.core.upfThroughput}
            onChange={(v) => updateCore('upfThroughput', v)}
            min={10}
            max={500}
            step={5}
            unit="Gbps"
            icon={Zap}
            color="neon-blue"
          />
          <ControlSlider
            label="Session Setup Success Rate"
            value={networkState.core.sessionSetupSuccessRate}
            onChange={(v) => updateCore('sessionSetupSuccessRate', v)}
            min={90}
            max={100}
            step={0.01}
            unit="%"
            icon={Gauge}
            color="neon-green"
          />
          <ControlSlider
            label="Control Plane Latency"
            value={networkState.core.controlPlaneLatency}
            onChange={(v) => updateCore('controlPlaneLatency', v)}
            min={0.5}
            max={50}
            step={0.1}
            unit="ms"
            icon={Activity}
            color="neon-amber"
          />
          <ControlSlider
            label="User Plane Latency"
            value={networkState.core.userPlaneLatency}
            onChange={(v) => updateCore('userPlaneLatency', v)}
            min={0.5}
            max={50}
            step={0.1}
            unit="ms"
            icon={Activity}
            color="neon-amber"
          />
          <ControlSlider
            label="Packet Drop Rate"
            value={networkState.core.packetDropRate}
            onChange={(v) => updateCore('packetDropRate', v)}
            min={0}
            max={5}
            step={0.01}
            unit="%"
            icon={Wifi}
            color="neon-red"
          />
        </ControlSection>
        
        {/* xNF Controls */}
        <ControlSection title="xNF Infrastructure" icon={Cpu} color="cyan-400">
          {Object.entries(networkState.xnf).map(([nf, metrics]) => (
            <div key={nf} className="space-y-3 p-3 bg-dark-700/30 rounded-lg">
              <div className="text-sm font-medium text-white uppercase">{nf}</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <ControlSlider
                  label="CPU Utilization"
                  value={metrics.cpu}
                  onChange={(v) => updateXNF(nf, 'cpu', v)}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  color="cyan-400"
                />
                <ControlSlider
                  label="Memory Utilization"
                  value={metrics.memory}
                  onChange={(v) => updateXNF(nf, 'memory', v)}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  color="neon-blue"
                />
              </div>
            </div>
          ))}
          <div className="pt-3 border-t border-gray-700/50">
            <div className="text-sm font-medium text-white mb-3">Kubernetes Cluster</div>
            <ControlSlider
              label="Node Pressure"
              value={networkState.cluster.nodePressure}
              onChange={(v) => updateCluster('nodePressure', v)}
              min={0}
              max={100}
              step={1}
              unit="%"
              icon={Cpu}
              color="neon-amber"
            />
            <ControlSlider
              label="K8s Health"
              value={networkState.cluster.kubernetesHealth}
              onChange={(v) => updateCluster('kubernetesHealth', v)}
              min={0}
              max={100}
              step={1}
              unit="%"
              icon={Gauge}
              color="neon-green"
            />
            <ControlSlider
              label="Service Mesh Latency"
              value={networkState.cluster.serviceMeshLatency}
              onChange={(v) => updateCluster('serviceMeshLatency', v)}
              min={0.1}
              max={20}
              step={0.1}
              unit="ms"
              icon={Activity}
              color="neon-blue"
            />
          </div>
        </ControlSection>
        
        {/* Network Slices */}
        <ControlSection title="Network Slices" icon={Layers} color="indigo-400">
          {/* eMBB */}
          <div className="space-y-3 p-3 bg-dark-700/30 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-sm font-medium text-white">eMBB (Enhanced Mobile Broadband)</span>
            </div>
            <ControlSlider
              label="Latency"
              value={networkState.slices.embb.latency}
              onChange={(v) => updateSlice('embb', 'latency', v)}
              min={1}
              max={100}
              step={0.5}
              unit="ms"
              color="blue-400"
            />
            <ControlSlider
              label="Throughput"
              value={networkState.slices.embb.throughput}
              onChange={(v) => updateSlice('embb', 'throughput', v)}
              min={50}
              max={1000}
              step={10}
              unit="Mbps"
              color="blue-400"
            />
            <ControlSlider
              label="Reliability"
              value={networkState.slices.embb.reliability}
              onChange={(v) => updateSlice('embb', 'reliability', v)}
              min={95}
              max={100}
              step={0.01}
              unit="%"
              color="neon-green"
            />
          </div>
          
          {/* URLLC */}
          <div className="space-y-3 p-3 bg-dark-700/30 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-sm font-medium text-white">URLLC (Ultra-Reliable Low Latency)</span>
            </div>
            <ControlSlider
              label="Latency"
              value={networkState.slices.urllc.latency}
              onChange={(v) => updateSlice('urllc', 'latency', v)}
              min={0.1}
              max={10}
              step={0.1}
              unit="ms"
              color="red-400"
            />
            <ControlSlider
              label="Throughput"
              value={networkState.slices.urllc.throughput}
              onChange={(v) => updateSlice('urllc', 'throughput', v)}
              min={10}
              max={500}
              step={5}
              unit="Mbps"
              color="red-400"
            />
            <ControlSlider
              label="Reliability"
              value={networkState.slices.urllc.reliability}
              onChange={(v) => updateSlice('urllc', 'reliability', v)}
              min={99}
              max={100}
              step={0.0001}
              unit="%"
              color="neon-green"
            />
          </div>
          
          {/* mMTC */}
          <div className="space-y-3 p-3 bg-dark-700/30 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-sm font-medium text-white">mMTC (Massive Machine Type Comm)</span>
            </div>
            <ControlSlider
              label="Latency"
              value={networkState.slices.mmtc.latency}
              onChange={(v) => updateSlice('mmtc', 'latency', v)}
              min={10}
              max={500}
              step={5}
              unit="ms"
              color="green-400"
            />
            <ControlSlider
              label="Throughput"
              value={networkState.slices.mmtc.throughput}
              onChange={(v) => updateSlice('mmtc', 'throughput', v)}
              min={10}
              max={300}
              step={5}
              unit="Mbps"
              color="green-400"
            />
            <ControlSlider
              label="Reliability"
              value={networkState.slices.mmtc.reliability}
              onChange={(v) => updateSlice('mmtc', 'reliability', v)}
              min={95}
              max={100}
              step={0.01}
              unit="%"
              color="neon-green"
            />
          </div>
        </ControlSection>
      </div>
    </div>
  );
};

export default SimulationControlPanel;
