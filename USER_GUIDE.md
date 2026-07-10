# 🎛️ 5G Digital Twin Control Plane - Complete User Guide

## 📖 Table of Contents
1. [Overview](#overview)
2. [Application Architecture](#application-architecture)
3. [Control Panel Features](#control-panel-features)
4. [Causal Relationships Map](#causal-relationships-map)
5. [Parameter Reference Guide](#parameter-reference-guide)
6. [Presets Explained](#presets-explained)
7. [Fault Injection](#fault-injection)
8. [AI Decision Engine](#ai-decision-engine)
9. [Network Slicing](#network-slicing)
10. [Troubleshooting](#troubleshooting)

---

## 🌐 Overview

The **5G Digital Twin Control Plane** is an industry-grade autonomous network management simulator that provides:
- Real-time visualization of a complete 5G network
- Interactive control over all network parameters
- Automatic causal relationship propagation
- Predictive AI for SLA risk assessment
- Autonomous decision-making capabilities

**Access URL:** `http://localhost:5174/`

---

## 🏗️ Application Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        HEADER                                    │
│  Network Health Status | Simulation Mode Toggle                  │
├─────────────────────────────────────────────────────────────────┤
│                   GLOBAL NETWORK PANEL                           │
│  Latency | Throughput | Packet Loss | UEs | SLA | AI Confidence │
├─────────────────────────────────────────────────────────────────┤
│                 SIMULATION CONTROL PANEL                         │
│  All Sliders | Presets | Speed Control | Pause/Resume            │
├─────────────────┬───────────────────────────────────────────────┤
│ NETWORK TOPOLOGY│              TRAFFIC GENERATOR                 │
│ UE/gNB Visual   │  Packet Injection | PPS | QoS Controls         │
├─────────────────┼───────────────────────────────────────────────┤
│    RAN PANEL    │            CORE NETWORK PANEL                  │
│ RSRP/SINR/PRB   │  AMF/SMF/UPF Loads | Latencies                │
├─────────────────┴───────────────────────────────────────────────┤
│                      xNF INFRASTRUCTURE                          │
│  AMF | SMF | UPF | NRF | AUSF | UDM (CPU/Memory/Network I/O)    │
├─────────────────────────────────────────────────────────────────┤
│                     NETWORK SLICING                              │
│  eMBB | URLLC | mMTC (Latency/Throughput/Reliability/SLA Risk)  │
├─────────────────┬───────────────────────────────────────────────┤
│ PREDICTIVE AI   │        AUTONOMOUS DECISION PANEL               │
│ Trends & Risks  │  AI Actions | Execution | Results              │
├─────────────────┼───────────────────────────────────────────────┤
│ FAULT INJECTION │            EVENT TIMELINE                      │
│ Traffic Surge   │  Real-time logs of all events                  │
│ xNF Failure     │                                                │
├─────────────────┴───────────────────────────────────────────────┤
│                        FOOTER                                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎛️ Control Panel Features

### Simulation Controls

| Control | Function |
|---------|----------|
| **Speed (0.5x - 5x)** | How fast the simulation updates. Higher = faster changes |
| **Pause/Resume** | Stop/start the simulation loop |
| **Reset** | Return all values to baseline (Normal operation) |

### Quick Presets

| Preset | Description | What Changes |
|--------|-------------|--------------|
| **Normal** | Baseline operation | Resets to default values (~15,000 UEs) |
| **High Load** | Peak traffic hours | UEs: 25,000, Interference: -95 dBm |
| **Congested** | Network under stress | UEs: 35,000, Interference: -80 dBm |
| **Low Latency** | URLLC optimized | UEs: 8,000, Interference: -125 dBm |
| **Massive IoT** | 50K+ IoT devices | UEs: 50,000, Lower throughput |

---

## 🔗 Causal Relationships Map

### **PRIMARY DRIVER: Active UEs (User Equipment)**

When you change **Active UEs**, here's the cascade:

```
Active UEs ↑
    │
    ├──→ PRB Utilization UL ↑
    ├──→ PRB Utilization DL ↑
    ├──→ AMF Load ↑
    ├──→ SMF Load ↑
    ├──→ Mobility Events/Min ↑
    │
    └──→ (If PRB > 70%)
            ├──→ Overall Latency ↑↑
            ├──→ Cell Throughput ↓
            ├──→ eMBB Latency ↑
            ├──→ mMTC Latency ↑
            └──→ SLA Compliance ↓
```

### **PRIMARY DRIVER: Interference Level**

When you change **Interference Level** (-130 to -70 dBm):

```
Interference Level ↑ (less negative = worse)
    │
    ├──→ SINR ↓
    │       │
    │       ├──→ Handover Success Rate ↓
    │       ├──→ RSRP ↓
    │       └──→ RSRQ ↓
    │
    └──→ (If SINR < 10)
            ├──→ Packet Loss ↑
            └──→ SLA Compliance ↓
```

### **PRIMARY DRIVER: UPF Throughput**

When you change **UPF Throughput**:

```
UPF Throughput ↑
    │
    ├──→ UPF CPU ↑
    ├──→ UPF Memory ↑
    ├──→ UPF Network I/O ↑
    ├──→ Aggregate Throughput ↑
    │
    └──→ (If UPF CPU > 70%)
            ├──→ User Plane Latency ↑↑
            ├──→ Packet Drop Rate ↑
            └──→ Packet Loss ↑
```

### Complete Relationship Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           CAUSAL FLOW DIAGRAM                                 │
│                                                                               │
│   ┌─────────────┐                                                            │
│   │ Active UEs  │──────┬──────────────────────────────────────┐              │
│   │ (Primary)   │      │                                      │              │
│   └─────────────┘      ▼                                      ▼              │
│                   ┌─────────┐                           ┌──────────┐         │
│                   │ PRB UL  │                           │ AMF Load │         │
│                   │ PRB DL  │                           │ SMF Load │         │
│                   └────┬────┘                           └────┬─────┘         │
│                        │                                     │               │
│                        ▼                                     ▼               │
│   ┌───────────────┐  ┌─────────────┐              ┌─────────────────┐       │
│   │ Interference  │──│    SINR     │              │ Control Plane   │       │
│   │   Level       │  └──────┬──────┘              │    Latency      │       │
│   │  (Primary)    │         │                     └─────────────────┘       │
│   └───────────────┘         ▼                                               │
│                      ┌──────────────┐                                       │
│                      │  Handover    │                                       │
│                      │ Success Rate │                                       │
│                      └──────┬───────┘                                       │
│                             │                                               │
│   ┌───────────────┐         ▼                                               │
│   │ UPF Throughput│   ┌───────────┐    ┌─────────────┐    ┌──────────┐     │
│   │   (Primary)   │──▶│ UPF CPU   │───▶│ User Plane  │───▶│ Packet   │     │
│   └───────────────┘   │ UPF Memory│    │   Latency   │    │   Loss   │     │
│                       └───────────┘    └─────────────┘    └────┬─────┘     │
│                                                                 │           │
│                             ┌────────────────────────────────────┘           │
│                             ▼                                               │
│                    ┌────────────────┐                                       │
│                    │ SLA Compliance │                                       │
│                    │ Health Status  │                                       │
│                    │ AI Confidence  │                                       │
│                    └────────────────┘                                       │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Parameter Reference Guide

### Global Parameters

| Parameter | Range | Unit | Description | Effects When Changed |
|-----------|-------|------|-------------|---------------------|
| **Overall Latency** | 1-100 | ms | End-to-end network delay | *Computed* - depends on PRB, UPF |
| **Aggregate Throughput** | 100-2000 | Gbps | Total network capacity | *Computed* - depends on UPF, Cell |
| **Packet Loss** | 0-10 | % | Data loss rate | *Computed* - depends on drop rate, handover |
| **Active UEs** | 1,000-100,000 | count | Connected devices | **PRIMARY** - drives PRB, AMF, SMF |
| **SLA Compliance** | 50-100 | % | Service level adherence | *Computed* - from all factors |
| **AI Confidence** | 55-99 | % | Model certainty | *Computed* - inversely related to instability |

### RAN Parameters

| Parameter | Range | Unit | Description | Effects When Changed |
|-----------|-------|------|-------------|---------------------|
| **RSRP** | -140 to -40 | dBm | Signal strength | *Computed* from SINR |
| **RSRQ** | -20 to -3 | dB | Signal quality | *Computed* from RSRP |
| **SINR** | -10 to 40 | dB | Signal-to-noise ratio | *Computed* from Interference |
| **PRB Utilization UL** | 5-100 | % | Uplink resource usage | *Computed* from UEs |
| **PRB Utilization DL** | 5-100 | % | Downlink resource usage | *Computed* from UEs |
| **Cell Throughput** | 0.2-5 | Gbps | Per-cell capacity | *Computed* from PRB congestion |
| **Handover Success** | 70-100 | % | Mobility success rate | *Computed* from SINR |
| **Interference Level** | -130 to -70 | dBm | Radio interference | **PRIMARY** - drives SINR chain |
| **Mobility Events** | 20-500 | /min | Handover frequency | *Computed* from UEs |

### Core Network Parameters

| Parameter | Range | Unit | Description | Effects When Changed |
|-----------|-------|------|-------------|---------------------|
| **AMF Load** | 5-100 | % | Access management load | *Computed* from UEs |
| **SMF Load** | 5-100 | % | Session management load | *Computed* from UEs |
| **UPF Throughput** | 50-300 | Gbps | User plane capacity | **PRIMARY** - drives UPF resources |
| **Session Setup Rate** | 90-100 | % | Registration success | *Computed* from AMF load |
| **Control Plane Latency** | 0.5-50 | ms | Signaling delay | *Computed* from AMF load |
| **User Plane Latency** | 0.5-50 | ms | Data path delay | *Computed* from UPF CPU |
| **Packet Drop Rate** | 0-10 | % | UPF packet drops | *Computed* from UPF CPU |

### xNF (Network Functions) Parameters

| xNF | CPU Range | Memory Range | Computed From |
|-----|-----------|--------------|---------------|
| **AMF** | 5-100% | 15-100% | AMF Load |
| **SMF** | 5-100% | 15-100% | SMF Load |
| **UPF** | 10-100% | 20-100% | UPF Throughput + PRB |
| **NRF** | 5-60% | 10-70% | Average xNF load |
| **AUSF** | 5-70% | 10-70% | Average xNF load |
| **UDM** | 5-75% | 10-80% | Average xNF load |

### Cluster Parameters

| Parameter | Range | Computed From |
|-----------|-------|---------------|
| **Node Pressure** | 5-100% | Average xNF CPU |
| **Kubernetes Health** | 50-100% | Inverse of Node Pressure |
| **Service Mesh Latency** | 0.5-15 ms | Node Pressure |

### Network Slice Parameters

| Slice | Latency Typical | Throughput Share | SLA Target |
|-------|-----------------|------------------|------------|
| **eMBB** | 10-100 ms | 50% of aggregate | Latency < 25ms |
| **URLLC** | 0.1-10 ms | 15% of aggregate | Latency < 2ms |
| **mMTC** | 10-200 ms | 10% of aggregate | High device count |

---

## 🎯 Presets Explained

### Normal (Baseline)
- **UEs:** ~15,000
- **Interference:** -105 dBm (good)
- **Result:** All metrics green, stable operation

### High Load
```
Changes:
  Active UEs: 25,000 (+67%)
  Interference: -95 dBm (moderate)
  UPF Throughput: 200 Gbps

Expected Effects:
  ├─ PRB Utilization: ~75-85%
  ├─ AMF/SMF Load: ~65-75%
  ├─ Latency: ~15-20ms
  ├─ Health Status: "at-risk"
  └─ AI Predictions: Warning state
```

### Congested
```
Changes:
  Active UEs: 35,000 (+133%)
  Interference: -80 dBm (poor)
  UPF Throughput: 180 Gbps

Expected Effects:
  ├─ PRB Utilization: >90%
  ├─ SINR: <10 dB
  ├─ Handover Success: <95%
  ├─ Latency: 25-50ms
  ├─ Packet Loss: >1%
  ├─ Health Status: "degrading"
  └─ SLA Compliance: <90%
```

### Low Latency
```
Changes:
  Active UEs: 8,000 (-47%)
  Interference: -125 dBm (excellent)
  UPF Throughput: 200 Gbps

Expected Effects:
  ├─ PRB Utilization: <50%
  ├─ SINR: >25 dB
  ├─ Latency: <10ms
  ├─ URLLC Latency: <1ms
  ├─ Health Status: "stable"
  └─ SLA Compliance: >99%
```

### Massive IoT
```
Changes:
  Active UEs: 50,000 (+233%)
  Interference: -100 dBm
  UPF Throughput: 120 Gbps (lower - IoT is bursty)

Expected Effects:
  ├─ PRB Utilization: 85-95%
  ├─ mMTC Slice: Heavy load
  ├─ Mobility Events: Very high
  ├─ Latency: Variable
  └─ mMTC SLA Risk: Elevated
```

---

## ⚡ Fault Injection

### Traffic Surge
**What it does:**
- Increases Active UEs by 80%
- Increases Interference by +20 dBm

**Cascade effects:**
```
Traffic Surge
    │
    ├─→ UEs: 15,000 → 27,000
    ├─→ Interference: -105 → -85 dBm
    │
    └─→ Triggers:
          ├─ PRB > 85%
          ├─ SINR drops
          ├─ Latency spikes
          ├─ Packet loss increases
          └─ Health → "at-risk"
```

### xNF Failure (UPF Saturation)
**What it does:**
- Sets UPF CPU to 95%
- Sets UPF Memory to 93%
- Reduces UPF Throughput by 70%

**Cascade effects:**
```
xNF Failure
    │
    ├─→ UPF CPU: → 95%
    ├─→ UPF Throughput: → 30% of original
    │
    └─→ Triggers:
          ├─ User Plane Latency > 20ms
          ├─ Packet Drop Rate > 3%
          ├─ Global Packet Loss > 2%
          ├─ Aggregate Throughput ↓↓
          └─ Health → "degrading"
```

---

## 🤖 AI Decision Engine

### Available AI Actions

| Action | When Triggered | What It Does |
|--------|---------------|--------------|
| **Scale UPF** | UPF CPU > 80% | Increases UPF Throughput by 50% |
| **Reallocate PRBs** | PRB > 85% | Reduces effective UE load by 15% |
| **Prioritize URLLC** | URLLC latency at risk | Reduces interference by 10 dBm |
| **Reroute Traffic** | High interference | Reduces interference + UE load |

### Prediction Triggers

| Condition | Prediction |
|-----------|------------|
| PRB > 75% OR AMF > 70% | Latency Trend: "increasing" |
| PRB > 85% OR UPF CPU > 85% | Throughput Trend: "decreasing" |
| SLA Risk > 25% | Risk warning displayed |
| SLA Risk > 50% | Time-to-issue countdown |

---

## 🔪 Network Slicing Behavior

### eMBB (Enhanced Mobile Broadband)
- **Use case:** Video streaming, downloads
- **Priority:** Medium
- **Latency tolerance:** Medium (< 25ms SLA)
- **Behavior under load:** Degrades proportionally

### URLLC (Ultra-Reliable Low-Latency)
- **Use case:** Autonomous vehicles, remote surgery
- **Priority:** Highest
- **Latency tolerance:** Very low (< 2ms SLA)
- **Behavior under load:** Protected until PRB > 85%

### mMTC (Massive Machine-Type Communications)
- **Use case:** IoT sensors, smart meters
- **Priority:** Lowest
- **Latency tolerance:** High (< 200ms OK)
- **Behavior under load:** Most affected by UE count

---

## ❓ Troubleshooting

### Values Keep Resetting
**Solution:** After making a change, the simulation waits 3 seconds before applying noise. Your values are preserved - only tiny fluctuations are added.

### Nothing Changes When I Move Slider
**Check:** 
1. Is simulation running? (Should show "Pause" button)
2. Are you changing a PRIMARY parameter (UEs, Interference, UPF Throughput)?
3. Computed values update automatically

### Health Status Stuck on "Degrading"
**Fix:** 
1. Reduce Active UEs below 20,000
2. Reduce Interference below -100 dBm
3. Click "Reset" to restore baseline
4. Or click a healing AI action

### AI Not Triggering Actions
**Note:** AI actions must be manually clicked in the Autonomous Decision panel. The system shows recommendations but requires human approval.

---

## 📋 Quick Reference Card

### Primary Controls (Change These First)
| Control | Effect |
|---------|--------|
| **Active UEs ↑** | Everything gets busier |
| **Interference ↑** | Signal quality degrades |
| **UPF Throughput ↑** | More capacity, more UPF load |

### Health Indicators
| Status | Meaning |
|--------|---------|
| 🟢 **Stable** | SLA > 97%, Packet Loss < 0.5%, PRB < 75% |
| 🟡 **At-Risk** | SLA > 92%, Some degradation |
| 🔴 **Degrading** | SLA < 92%, Active intervention needed |

### Keyboard Shortcuts
- Simulation is controlled via UI buttons
- No keyboard shortcuts currently

---

## 📞 Support

This is a simulation tool for demonstration purposes. For questions about 5G network concepts, refer to 3GPP specifications.

**Version:** 1.0.0  
**Last Updated:** January 2026
