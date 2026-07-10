import React, { useEffect } from 'react';
import { useNetworkStore, simulateNetworkBehavior } from './store/networkStore';
import Header from './components/Header';
import GlobalNetworkPanel from './components/GlobalNetworkPanel';
import RANPanel from './components/RANPanel';
import CoreNetworkPanel from './components/CoreNetworkPanel';
import XNFPanel from './components/XNFPanel';
import SlicingPanel from './components/SlicingPanel';
import PredictiveAIPanel from './components/PredictiveAIPanel';
import AutonomousDecisionPanel from './components/AutonomousDecisionPanel';
import EventTimeline from './components/EventTimeline';
import FaultInjectionPanel from './components/FaultInjectionPanel';
import ArchitecturePanel from './components/ArchitecturePanel';
import SimulationControlPanel from './components/SimulationControlPanel';
import TrafficGeneratorPanel from './components/TrafficGeneratorPanel';
import NetworkTopologyPanel from './components/NetworkTopologyPanel';
import Footer from './components/Footer';

function App() {

  const {
    networkState,
    setNetworkStateDirectly,
    isSimulationRunning,
    simulationSpeed,
    lastManualChange,
    addEvent
  } = useNetworkStore();



  /* ==========================================
   BACKEND SYNC LOOP (AI + ML)
   Runs only when Simulation Mode is ON
========================================== */
useEffect(() => {

  if (!isSimulationRunning) return;

  const backendInterval = setInterval(() => {

    const state = useNetworkStore.getState().networkState;

    fetch("http://127.0.0.1:5000/simulate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        active_ues: state.global.activeUEs,
        latency: state.global.overallLatency,
        throughput: state.global.aggregateThroughput,
        packet_loss: state.global.packetLoss
      })
    })
      .then(res => res.json())
      .then(data => {

        useNetworkStore.getState().updateNetworkState({
          global: {
            slaCompliance: data.sla_compliance
          }
        });

        useNetworkStore.getState().updateAIDecision({
          currentDecision: data.decision,
          confidenceLevel: data.ml_prediction?.ai_confidence,
          actionType: data.decision,
          isExecuting: false
        });

        useNetworkStore.getState().addEvent({
          type: "ai",
          severity: data.network_health < 40 ? "critical" : "info",
          title: `AI Decision: ${data.decision}`,
          description: `Confidence: ${data.ml_prediction?.ai_confidence}%`
        });

      })
      .catch(err => console.error("Backend Error:", err));

  }, 3000);

  return () => clearInterval(backendInterval);

}, [isSimulationRunning]);



  /* ==========================================
     BACKEND SYNC LOOP (AI + ML)
     Runs every 3 seconds
  ========================================== */
  // useEffect(() => {

  //   const backendInterval = setInterval(() => {

  //     const state = useNetworkStore.getState().networkState;

  //     fetch("http://127.0.0.1:5000/simulate", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json"
  //       },
  //       body: JSON.stringify({
  //         active_ues: state.global.activeUEs,
  //         latency: state.global.overallLatency,
  //         throughput: state.global.aggregateThroughput,
  //         packet_loss: state.global.packetLoss
  //       })
  //     })
  //       .then(res => res.json())
  //       .then(data => {

  //         // Update SLA compliance
  //         useNetworkStore.getState().updateNetworkState({
  //           global: {
  //             slaCompliance: data.sla_compliance
  //           }
  //         });

  //         // Update AI Decision panel
  //         useNetworkStore.getState().updateAIDecision({
  //           currentDecision: data.decision,
  //           confidenceLevel: data.ml_prediction?.ai_confidence,
  //           actionType: data.decision,
  //           isExecuting: false
  //         });

  //         // Add event to timeline
  //         useNetworkStore.getState().addEvent({
  //           type: "ai",
  //           severity: data.network_health < 40 ? "critical" : "info",
  //           title: `AI Decision: ${data.decision}`,
  //           description: `Confidence: ${data.ml_prediction?.ai_confidence}%`
  //         });

  //       })
  //       .catch(err => console.error("Backend Error:", err));

  //   }, 3000);

  //   return () => clearInterval(backendInterval);

  // }, []);

  /* ==========================================
     SIMULATION LOOP (Visual fluctuations only)
  ========================================== */
  useEffect(() => {

  if (!isSimulationRunning) return;

  const interval = setInterval(() => {

    const state = useNetworkStore.getState().networkState;
    const timeSinceManual = Date.now() - useNetworkStore.getState().lastManualChange;

    const newState = simulateNetworkBehavior(state, timeSinceManual);

    useNetworkStore.getState().setNetworkStateDirectly(newState);

  }, 1000);   // 🔥 every 1 second

  return () => clearInterval(interval);

}, [isSimulationRunning]);
  // useEffect(() => {

  //   if (!isSimulationRunning) return;

  //   const interval = setInterval(() => {

  //     const timeSinceManual = Date.now() - lastManualChange;
  //     const newState = simulateNetworkBehavior(networkState, timeSinceManual);

  //     setNetworkStateDirectly(newState);

  //   }, Math.round(2000 / simulationSpeed));

  //   return () => clearInterval(interval);

  // }, [
  //   isSimulationRunning,
  //   networkState,
  //   setNetworkStateDirectly,
  //   simulationSpeed,
  //   lastManualChange
  // ]);

  /* ==========================================
     INITIAL EVENT
  ========================================== */
  useEffect(() => {
    addEvent({
      type: 'info',
      severity: 'info',
      title: 'Digital Twin Initialized',
      description: 'Simulation engine active, backend AI connected',
    });
  }, []);

  return (
    <div className="min-h-screen bg-dark-900 grid-pattern">
      <Header />

      <main className="max-w-[1920px] mx-auto px-6 py-6 space-y-6">

        <GlobalNetworkPanel />
        <SimulationControlPanel />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <NetworkTopologyPanel />
          <TrafficGeneratorPanel />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <RANPanel />
          <CoreNetworkPanel />
        </div>

        <XNFPanel />
        <SlicingPanel />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <PredictiveAIPanel />
          <AutonomousDecisionPanel />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <FaultInjectionPanel />
            <ArchitecturePanel />
          </div>
          <div className="lg:col-span-2">
            <EventTimeline />
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}

export default App;
