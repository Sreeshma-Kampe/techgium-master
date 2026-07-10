import { create } from 'zustand';

// ==========================================
// HELPER FUNCTIONS
// ==========================================
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const randomNoise = (base, noisePercent) => {
  const noise = base * (noisePercent / 100);
  return base + (Math.random() - 0.5) * 2 * noise;
};

// Deep merge helper for nested state updates
const deepMerge = (target, source) => {
  const result = { ...target };
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
};

// ==========================================
// INITIAL STATES
// ==========================================
const initialNetworkState = {
  global: {
    overallLatency: 12.5,
    aggregateThroughput: 847.3,
    packetLoss: 0.02,
    activeUEs: 15420,
    slaCompliance: 99.2,
    aiConfidence: 94.5,
  },
  ran: {
    rsrp: -78,
    rsrq: -9.5,
    sinr: 18.2,
    prbUtilizationUL: 45,
    prbUtilizationDL: 62,
    cellThroughput: 2.4,
    handoverSuccessRate: 98.5,
    interferenceLevel: -105,
    mobilityEventsPerMin: 124,
  },
  core: {
    amfLoad: 42,
    smfLoad: 38,
    upfThroughput: 156.7,
    sessionSetupSuccessRate: 99.8,
    controlPlaneLatency: 4.2,
    userPlaneLatency: 8.3,
    packetDropRate: 0.01,
  },
  xnf: {
    amf: { cpu: 45, memory: 52, podRestarts: 0, scalingEvents: 2, networkIO: 1.2 },
    smf: { cpu: 38, memory: 48, podRestarts: 0, scalingEvents: 1, networkIO: 0.8 },
    upf: { cpu: 68, memory: 71, podRestarts: 0, scalingEvents: 3, networkIO: 2.4 },
    nrf: { cpu: 22, memory: 35, podRestarts: 0, scalingEvents: 0, networkIO: 0.3 },
    ausf: { cpu: 28, memory: 32, podRestarts: 0, scalingEvents: 0, networkIO: 0.4 },
    udm: { cpu: 31, memory: 38, podRestarts: 0, scalingEvents: 1, networkIO: 0.5 },
  },
  cluster: {
    nodePressure: 35,
    kubernetesHealth: 100,
    serviceMeshLatency: 1.8,
  },
  slices: {
    embb: { latency: 15, throughput: 450, reliability: 99.5, slaViolationProb: 2.1 },
    urllc: { latency: 1.2, throughput: 120, reliability: 99.999, slaViolationProb: 0.5 },
    mmtc: { latency: 45, throughput: 85, reliability: 99.2, slaViolationProb: 3.2 },
  },
  healthStatus: 'stable',
  simulationMode: true,
};

const initialPredictions = {
  latencyTrend: 'stable',
  throughputTrend: 'stable',
  slaRiskProbability: 5.2,
  detectedRisk: null,
  rootCause: null,
  timeToIssue: null,
};

const initialAIDecision = {
  currentDecision: null,
  actionType: null,
  confidenceLevel: null,
  postActionResult: null,
  isExecuting: false,
};

// ==========================================
// CAUSAL RELATIONSHIP ENGINE
// When you change one parameter, related parameters adjust automatically
// ==========================================
const applyCausalEffects = (state) => {
  const s = JSON.parse(JSON.stringify(state));
  
  // === UE COUNT EFFECTS ===
  // More users = more load everywhere
  const ueLoadFactor = s.global.activeUEs / 15000;
  
  // UEs affect PRB utilization
  const basePrbUL = 25 + (ueLoadFactor * 35);
  const basePrbDL = 35 + (ueLoadFactor * 40);
  s.ran.prbUtilizationUL = clamp(basePrbUL + (Math.random() - 0.5) * 5, 5, 100);
  s.ran.prbUtilizationDL = clamp(basePrbDL + (Math.random() - 0.5) * 5, 5, 100);
  
  // UEs affect core load
  s.core.amfLoad = clamp(20 + (ueLoadFactor * 35) + (Math.random() - 0.5) * 5, 5, 100);
  s.core.smfLoad = clamp(15 + (ueLoadFactor * 30) + (Math.random() - 0.5) * 5, 5, 100);
  
  // UEs affect mobility events
  s.ran.mobilityEventsPerMin = Math.round(clamp(60 + (ueLoadFactor * 80), 20, 500));
  
  // === PRB CONGESTION EFFECTS ===
  const prbCongestion = Math.max(s.ran.prbUtilizationDL, s.ran.prbUtilizationUL) / 100;
  
  if (prbCongestion > 0.7) {
    const penalty = Math.pow((prbCongestion - 0.7) / 0.3, 1.5);
    // Congestion increases latency
    s.global.overallLatency = clamp(8 + penalty * 25, 1, 100);
    // Congestion reduces cell throughput
    s.ran.cellThroughput = clamp(3 - penalty * 1.5, 0.2, 5);
  } else {
    s.global.overallLatency = clamp(8 + prbCongestion * 8, 1, 50);
    s.ran.cellThroughput = clamp(3 - prbCongestion * 0.5, 0.5, 5);
  }
  
  // === INTERFERENCE EFFECTS ===
  // Higher interference (less negative) = worse SINR
  const interferenceOffset = (s.ran.interferenceLevel + 105) / 30;
  s.ran.sinr = clamp(20 - interferenceOffset * 8, -5, 35);
  
  // === SINR EFFECTS ===
  if (s.ran.sinr < 10) {
    const sinrPenalty = (10 - s.ran.sinr) / 15;
    s.ran.handoverSuccessRate = clamp(99 - sinrPenalty * 10, 70, 100);
    s.ran.rsrp = clamp(-75 - sinrPenalty * 20, -140, -40);
  } else {
    s.ran.handoverSuccessRate = clamp(98.5 + (s.ran.sinr - 10) * 0.05, 95, 99.9);
    s.ran.rsrp = clamp(-75 + (s.ran.sinr - 10) * 0.5, -100, -50);
  }
  
  // RSRQ correlates with RSRP
  s.ran.rsrq = clamp(-3 + (s.ran.rsrp + 80) * 0.1, -20, -3);
  
  // === CORE LOAD EFFECTS ===
  // AMF load affects control plane
  if (s.core.amfLoad > 60) {
    const amfPenalty = (s.core.amfLoad - 60) / 40;
    s.core.controlPlaneLatency = clamp(3 + amfPenalty * 15, 1, 50);
    s.core.sessionSetupSuccessRate = clamp(100 - amfPenalty * 5, 90, 100);
  } else {
    s.core.controlPlaneLatency = clamp(3 + s.core.amfLoad * 0.02, 1, 10);
    s.core.sessionSetupSuccessRate = clamp(99.9 - s.core.amfLoad * 0.01, 98, 100);
  }
  
  // === xNF RESOURCE CALCULATIONS ===
  // Sync xNF metrics with core loads
  s.xnf.amf.cpu = clamp(s.core.amfLoad * 1.05 + (Math.random() - 0.5) * 5, 5, 100);
  s.xnf.amf.memory = clamp(s.core.amfLoad * 1.1 + 10, 15, 100);
  s.xnf.smf.cpu = clamp(s.core.smfLoad * 1.0 + (Math.random() - 0.5) * 5, 5, 100);
  s.xnf.smf.memory = clamp(s.core.smfLoad * 1.05 + 12, 15, 100);
  
  // UPF based on throughput requirements
  const upfLoad = (s.core.upfThroughput / 200) * 70;
  s.xnf.upf.cpu = clamp(upfLoad + prbCongestion * 20, 10, 100);
  s.xnf.upf.memory = clamp(s.xnf.upf.cpu * 1.05 + 5, 20, 100);
  
  // UPF CPU affects user plane latency
  if (s.xnf.upf.cpu > 70) {
    const upfPenalty = (s.xnf.upf.cpu - 70) / 30;
    s.core.userPlaneLatency = clamp(6 + upfPenalty * 20, 1, 50);
    s.core.packetDropRate = clamp(0.01 + upfPenalty * 3, 0, 10);
  } else {
    s.core.userPlaneLatency = clamp(6 + s.xnf.upf.cpu * 0.03, 1, 15);
    s.core.packetDropRate = clamp(0.01 + s.xnf.upf.cpu * 0.001, 0, 0.5);
  }
  
  // Network I/O based on load
  s.xnf.amf.networkIO = clamp(s.xnf.amf.cpu * 0.025 + 0.2, 0.1, 5);
  s.xnf.smf.networkIO = clamp(s.xnf.smf.cpu * 0.02 + 0.1, 0.1, 3);
  s.xnf.upf.networkIO = clamp(s.core.upfThroughput * 0.015, 0.5, 8);
  s.xnf.nrf.networkIO = clamp(0.2 + ueLoadFactor * 0.2, 0.1, 1);
  s.xnf.ausf.networkIO = clamp(0.3 + ueLoadFactor * 0.2, 0.1, 1.5);
  s.xnf.udm.networkIO = clamp(0.4 + ueLoadFactor * 0.3, 0.1, 2);
  
  // Secondary xNFs scale with primary load
  const avgLoad = (s.xnf.amf.cpu + s.xnf.smf.cpu + s.xnf.upf.cpu) / 3;
  s.xnf.nrf.cpu = clamp(avgLoad * 0.4 + 5, 5, 60);
  s.xnf.nrf.memory = clamp(s.xnf.nrf.cpu * 1.3 + 10, 10, 70);
  s.xnf.ausf.cpu = clamp(avgLoad * 0.5 + 8, 5, 70);
  s.xnf.ausf.memory = clamp(s.xnf.ausf.cpu * 1.1 + 8, 10, 70);
  s.xnf.udm.cpu = clamp(avgLoad * 0.55 + 10, 5, 75);
  s.xnf.udm.memory = clamp(s.xnf.udm.cpu * 1.15 + 10, 10, 80);
  
  // === CLUSTER CALCULATIONS ===
  const avgXnfCpu = Object.values(s.xnf).reduce((sum, nf) => sum + nf.cpu, 0) / 6;
  s.cluster.nodePressure = clamp(avgXnfCpu * 0.85 + 5, 5, 100);
  
  if (s.cluster.nodePressure > 70) {
    s.cluster.kubernetesHealth = clamp(100 - (s.cluster.nodePressure - 70) * 2, 50, 100);
  } else {
    s.cluster.kubernetesHealth = clamp(100 - s.cluster.nodePressure * 0.05, 95, 100);
  }
  
  s.cluster.serviceMeshLatency = clamp(1 + s.cluster.nodePressure * 0.06, 0.5, 15);
  
  // === THROUGHPUT CALCULATION ===
  // Aggregate throughput from UPF and cell throughput
  s.global.aggregateThroughput = clamp(
    s.core.upfThroughput * 4 + s.ran.cellThroughput * 80,
    100, 2000
  );
  
  // === PACKET LOSS CALCULATION ===
  s.global.packetLoss = clamp(
    s.core.packetDropRate * 0.6 +
    (prbCongestion > 0.8 ? (prbCongestion - 0.8) * 8 : 0) +
    (s.ran.handoverSuccessRate < 96 ? (96 - s.ran.handoverSuccessRate) * 0.15 : 0),
    0, 10
  );
  
  // === SLICE CALCULATIONS ===
  // eMBB - affected by congestion
  s.slices.embb.latency = clamp(10 + prbCongestion * 25 + s.core.userPlaneLatency * 0.5, 1, 100);
  s.slices.embb.throughput = clamp(s.global.aggregateThroughput * 0.5, 20, 800);
  s.slices.embb.reliability = clamp(100 - prbCongestion * 2 - s.global.packetLoss * 0.5, 95, 99.99);
  
  // URLLC - prioritized, resilient to mild congestion
  s.slices.urllc.latency = clamp(0.5 + (prbCongestion > 0.85 ? (prbCongestion - 0.85) * 15 : 0), 0.1, 10);
  s.slices.urllc.throughput = clamp(s.global.aggregateThroughput * 0.15, 10, 200);
  s.slices.urllc.reliability = clamp(100 - (prbCongestion > 0.9 ? (prbCongestion - 0.9) * 10 : 0), 99.9, 99.9999);
  
  // mMTC - tolerant of latency, sensitive to UE count
  s.slices.mmtc.latency = clamp(30 + ueLoadFactor * 25, 10, 200);
  s.slices.mmtc.throughput = clamp(s.global.aggregateThroughput * 0.1, 10, 150);
  s.slices.mmtc.reliability = clamp(99.5 - ueLoadFactor * 0.3, 98, 99.9);
  
  // SLA violation probabilities
  s.slices.embb.slaViolationProb = clamp(
    (s.slices.embb.latency > 25 ? (s.slices.embb.latency - 25) * 1.5 : 1) + 
    (prbCongestion > 0.75 ? (prbCongestion - 0.75) * 30 : 0), 0, 100
  );
  s.slices.urllc.slaViolationProb = clamp(
    s.slices.urllc.latency > 2 ? (s.slices.urllc.latency - 2) * 12 : 0.3, 0, 100
  );
  s.slices.mmtc.slaViolationProb = clamp(
    (ueLoadFactor > 1.5 ? (ueLoadFactor - 1.5) * 10 : 1) +
    (s.slices.mmtc.latency > 80 ? (s.slices.mmtc.latency - 80) * 0.5 : 0), 0, 100
  );
  
  // === SLA COMPLIANCE ===
  const slaDeductions =
    (s.global.overallLatency > 15 ? (s.global.overallLatency - 15) * 0.4 : 0) +
    (s.global.packetLoss > 0.3 ? (s.global.packetLoss - 0.3) * 3 : 0) +
    (s.core.sessionSetupSuccessRate < 99 ? (99 - s.core.sessionSetupSuccessRate) * 1 : 0) +
    (s.ran.handoverSuccessRate < 97 ? (97 - s.ran.handoverSuccessRate) * 0.5 : 0);
  
  s.global.slaCompliance = clamp(100 - slaDeductions, 50, 100);
  
  // === HEALTH STATUS ===
  // if (s.global.slaCompliance > 97 && s.global.packetLoss < 0.5 && prbCongestion < 0.75) {
  //   s.healthStatus = 'stable';
  // } else if (s.global.slaCompliance > 92 && s.global.packetLoss < 2) {
  //   s.healthStatus = 'at-risk';
  // } else {
  //   s.healthStatus = 'degrading';
  // }
  const prevHealth = state.healthStatus;

if (prevHealth === 'stable') {
  if (s.global.slaCompliance < 92) {
    s.healthStatus = 'at-risk';
  } else {
    s.healthStatus = 'stable';
  }
}
else if (prevHealth === 'at-risk') {
  if (s.global.slaCompliance < 85) {
    s.healthStatus = 'degrading';
  } else if (s.global.slaCompliance > 96) {
    s.healthStatus = 'stable';
  } else {
    s.healthStatus = 'at-risk';
  }
}
else if (prevHealth === 'degrading') {
  if (s.global.slaCompliance > 90) {
    s.healthStatus = 'at-risk';
  } else {
    s.healthStatus = 'degrading';
  }
}
  
  // === AI CONFIDENCE ===
  const instability =
    (prbCongestion > 0.8 ? 12 : 0) +
    (s.core.amfLoad > 80 ? 8 : 0) +
    (s.xnf.upf.cpu > 85 ? 15 : 0) +
    (s.global.packetLoss > 1 ? 8 : 0) +
    (s.healthStatus === 'degrading' ? 10 : 0);
  
  s.global.aiConfidence = clamp(98 - instability, 55, 99);
  
  return s;
};

// ==========================================
// PREDICTION ENGINE
// ==========================================
const computePredictions = (state) => {
  const prbUtil = Math.max(state.ran.prbUtilizationDL, state.ran.prbUtilizationUL);
  const coreLoad = Math.max(state.core.amfLoad, state.core.smfLoad);
  const upfCpu = state.xnf.upf.cpu;
  
  const pred = {
    latencyTrend: 'stable',
    throughputTrend: 'stable',
    slaRiskProbability: 5,
    detectedRisk: null,
    rootCause: null,
    timeToIssue: null,
  };
  
  // Trends
  if (prbUtil > 75 || coreLoad > 70 || upfCpu > 75) {
    pred.latencyTrend = 'increasing';
  } else if (prbUtil < 45 && coreLoad < 45) {
    pred.latencyTrend = 'decreasing';
  }
  
  if (prbUtil > 85 || upfCpu > 85) {
    pred.throughputTrend = 'decreasing';
  } else if (prbUtil < 55 && upfCpu < 55) {
    pred.throughputTrend = 'increasing';
  }
  
  // Risk calculation
  const risk =
    (prbUtil > 70 ? (prbUtil - 70) * 1.8 : 0) +
    (coreLoad > 65 ? (coreLoad - 65) * 1.5 : 0) +
    (upfCpu > 70 ? (upfCpu - 70) * 2 : 0) +
    (state.global.packetLoss > 0.3 ? state.global.packetLoss * 12 : 0);
  
  pred.slaRiskProbability = clamp(5 + risk, 0, 100);
  
  // Risk detection
  if (pred.slaRiskProbability > 25) {
    const tti = Math.max(30, 360 - pred.slaRiskProbability * 3);
    pred.timeToIssue = tti;
    
    if (upfCpu > 80) {
      pred.detectedRisk = 'UPF resource saturation imminent';
      pred.rootCause = `UPF CPU at ${upfCpu.toFixed(0)}% - user plane degradation expected`;
    } else if (prbUtil > 85) {
      pred.detectedRisk = `SLA violation predicted in ${Math.ceil(tti / 60)} minutes`;
      pred.rootCause = `RAN congestion - PRB utilization at ${prbUtil.toFixed(0)}%`;
    } else if (coreLoad > 75) {
      pred.detectedRisk = 'Core network stress detected';
      pred.rootCause = 'High AMF/SMF load affecting session management';
    } else {
      pred.detectedRisk = 'Network performance degradation possible';
      pred.rootCause = 'Multiple contributing factors detected';
    }
  }
  
  return pred;
};

// ==========================================
// ZUSTAND STORE
// ==========================================
export const useNetworkStore = create((set, get) => ({
  networkState: JSON.parse(JSON.stringify(initialNetworkState)),
  predictions: { ...initialPredictions },
  aiDecision: { ...initialAIDecision },
  events: [],
  isSimulationRunning: true,
  simulationSpeed: 1,
  applyPreset: (preset) => {

  const { updateNetworkState, addEvent } = get();

  let eventData = {};

  switch (preset) {

    case 'normal':
      updateNetworkState({
        global: {
          activeUEs: 8000,
          overallLatency: 8,
          packetLoss: 0.05,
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
        global: { activeUEs: 25000 },
        ran: { interferenceLevel: -95 },
        core: { upfThroughput: 200 }
      });

      eventData = {
        severity: "warning",
        title: "Preset Applied: High Load",
        description: "Peak traffic scenario activated"
      };
      break;

    case 'congested':
      updateNetworkState({
        global: { activeUEs: 35000 },
        ran: { interferenceLevel: -80 },
        core: { upfThroughput: 180 }
      });

      eventData = {
        severity: "critical",
        title: "Preset Applied: Congested",
        description: "Network congestion stress simulated"
      };
      break;

    case 'lowLatency':
      updateNetworkState({
        global: { activeUEs: 8000 },
        ran: { interferenceLevel: -125 },
        core: { upfThroughput: 200 }
      });

      eventData = {
        severity: "info",
        title: "Preset Applied: Low Latency",
        description: "URLLC optimized scenario"
      };
      break;

    case 'massiveIoT':
      updateNetworkState({
        global: { activeUEs: 50000 },
        ran: { interferenceLevel: -100 },
        core: { upfThroughput: 120 }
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

  addEvent({
    type: "preset",
    severity: eventData.severity,
    title: eventData.title,
    description: eventData.description
  });

},
  lastManualChange: Date.now(),
  manualOverrides: {}, // Track which values were manually changed
  
  setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),
  
  // Main update function - applies causal relationships
  updateNetworkState: (updates) => {
    const current = get().networkState;
    const merged = deepMerge(current, updates);
    const withCausal = applyCausalEffects(merged);
    const newPredictions = computePredictions(withCausal);
    
    set({ 
      networkState: withCausal,
      predictions: newPredictions,
      lastManualChange: Date.now()
    });
  },
  
  // Direct update without causal (for simulation noise only)
  setNetworkStateDirectly: (newState) => {
    set({ networkState: newState });
  },
  
  updatePredictions: (updates) => set((state) => ({
    predictions: { ...state.predictions, ...updates },
  })),
  
  updateAIDecision: (updates) => set((state) => ({
    aiDecision: { ...state.aiDecision, ...updates },
  })),
  
  addEvent: (event) => set((state) => ({
    events: [
      { id: Date.now(), timestamp: new Date(), ...event },
      ...state.events.slice(0, 49),
    ],
  })),
  
  toggleSimulation: () => set((state) => ({
    isSimulationRunning: !state.isSimulationRunning,
  })),
  
  // Fault injection with causal effects
  injectTrafficSurge: () => {
    const current = get().networkState;
    get().updateNetworkState({
      global: { activeUEs: Math.min(current.global.activeUEs * 1.8, 50000) },
      ran: { interferenceLevel: Math.min(current.ran.interferenceLevel + 20, -70) }
    });
    
    get().addEvent({
      type: 'anomaly',
      severity: 'warning',
      title: 'Traffic Surge Detected',
      description: 'Abnormal traffic increase - UE count increased by 80%',
    });
  },
  
  injectXNFFailure: () => {
    const current = get().networkState;
    // Directly set high UPF load - causal will propagate effects
    const merged = deepMerge(current, {
      core: { upfThroughput: current.core.upfThroughput * 0.3 },
      xnf: { upf: { cpu: 95, memory: 93, podRestarts: current.xnf.upf.podRestarts + 2 } }
    });
    
    // Apply causal but keep the UPF values we forced
    const withCausal = applyCausalEffects(merged);
    withCausal.xnf.upf.cpu = 95;
    withCausal.xnf.upf.memory = 93;
    withCausal.core.upfThroughput = merged.core.upfThroughput;
    
    set({ 
      networkState: withCausal,
      predictions: computePredictions(withCausal),
      lastManualChange: Date.now()
    });
    
    get().addEvent({
      type: 'anomaly',
      severity: 'critical',
      title: 'UPF Resource Saturation',
      description: 'User Plane Function experiencing critical resource exhaustion',
    });
  },
  
  // AI Action execution
  executeAIAction: (action) => {
    set({ 
      aiDecision: {
        currentDecision: action.decision,
        actionType: action.type,
        confidenceLevel: action.confidence,
        postActionResult: null,
        isExecuting: true,
      }
    });
    
    get().addEvent({
      type: 'action',
      severity: 'info',
      title: `AI Action: ${action.decision}`,
      description: `Executing ${action.type} action with ${action.confidence} confidence`,
    });
    
    setTimeout(() => {
      const current = get().networkState;
      let updates = {};
      let result = {};
      
      switch (action.decision) {
        case 'Scale UPF':
          updates = {
            core: { upfThroughput: Math.min(current.core.upfThroughput * 1.5, 250) }
          };
          result = { latency: 'decreased', throughput: 'increased', slaRisk: 'decreased' };
          break;
          
        case 'Reallocate PRBs':
          updates = {
            global: { activeUEs: Math.max(current.global.activeUEs * 0.85, 5000) }
          };
          result = { latency: 'decreased', throughput: 'increased', slaRisk: 'decreased' };
          break;
          
        case 'Prioritize URLLC':
          // This is a policy change, manual override needed
          updates = {
            ran: { interferenceLevel: Math.max(current.ran.interferenceLevel - 10, -130) }
          };
          result = { latency: 'decreased', throughput: 'stable', slaRisk: 'decreased' };
          break;
          
        case 'Reroute Traffic':
          updates = {
            ran: { interferenceLevel: Math.max(current.ran.interferenceLevel - 15, -130) },
            global: { activeUEs: current.global.activeUEs * 0.9 }
          };
          result = { latency: 'decreased', throughput: 'stable', slaRisk: 'decreased' };
          break;
      }
      
      get().updateNetworkState(updates);
      
      set({ 
        aiDecision: {
          ...get().aiDecision,
          postActionResult: result,
          isExecuting: false,
        }
      });
      
      get().addEvent({
        type: 'result',
        severity: 'success',
        title: `Action Complete: ${action.decision}`,
        description: `Latency ${result.latency}, Throughput ${result.throughput}, SLA Risk ${result.slaRisk}`,
      });
      
      get().addEvent({
        type: 'learning',
        severity: 'info',
        title: 'Model Learning',
        description: 'Feedback loop: Action outcome recorded for model improvement',
      });
      
    }, 2000);
  },
  
  resetNetwork: () => {
    const fresh = applyCausalEffects(JSON.parse(JSON.stringify(initialNetworkState)));
    set({
      networkState: fresh,
      predictions: computePredictions(fresh),
      aiDecision: { ...initialAIDecision },
      lastManualChange: Date.now()
    });
    
    get().addEvent({
      type: 'info',
      severity: 'info',
      title: 'Network Reset',
      description: 'All parameters restored to baseline values',
    });
  },
}));

// ==========================================
// SIMULATION ENGINE
// Adds small realistic fluctuations WITHOUT resetting manual values
// ==========================================
export const simulateNetworkBehavior = (state, timeSinceManualChange) => {
  // If manual change was recent (< 3 seconds), skip simulation to let user see their change
  if (timeSinceManualChange < 500) {
    return state;
  }
  
  const s = JSON.parse(JSON.stringify(state));
  
  // Very small noise - just visual fluctuations, not value resets
  // The noise is 0.5-1% of the value, just to show "live" data
  
  // Global - tiny noise
  s.global.overallLatency = clamp(randomNoise(s.global.overallLatency, 1), 1, 100);
  s.global.aggregateThroughput = clamp(randomNoise(s.global.aggregateThroughput, 0.5), 100, 2000);
  
  // RAN - small fluctuations  
  s.ran.rsrp = clamp(randomNoise(s.ran.rsrp, 0.5), -140, -40);
  s.ran.rsrq = clamp(randomNoise(s.ran.rsrq, 0.5), -20, -3);
  s.ran.sinr = clamp(randomNoise(s.ran.sinr, 1), -10, 40);
  s.ran.mobilityEventsPerMin = Math.round(clamp(randomNoise(s.ran.mobilityEventsPerMin, 3), 10, 500));
  
  // Core - minor variations
  s.core.controlPlaneLatency = clamp(randomNoise(s.core.controlPlaneLatency, 1.5), 0.5, 50);
  s.core.userPlaneLatency = clamp(randomNoise(s.core.userPlaneLatency, 1.5), 0.5, 50);
  
  // xNF CPU/Memory - slight fluctuations
  Object.keys(s.xnf).forEach(nf => {
    s.xnf[nf].cpu = clamp(randomNoise(s.xnf[nf].cpu, 1), 5, 100);
    s.xnf[nf].memory = clamp(randomNoise(s.xnf[nf].memory, 0.5), 10, 100);
    s.xnf[nf].networkIO = clamp(randomNoise(s.xnf[nf].networkIO, 2), 0.1, 10);
  });
  
  // Slices - tiny latency/throughput noise
  Object.keys(s.slices).forEach(slice => {
    s.slices[slice].latency = clamp(randomNoise(s.slices[slice].latency, 1), 0.1, 500);
    s.slices[slice].throughput = clamp(randomNoise(s.slices[slice].throughput, 0.5), 10, 1000);
  });
  
  // Cluster
  s.cluster.serviceMeshLatency = clamp(randomNoise(s.cluster.serviceMeshLatency, 2), 0.5, 20);
  
  return s;
};
