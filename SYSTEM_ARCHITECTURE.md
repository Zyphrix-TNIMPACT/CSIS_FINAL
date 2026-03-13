# 🏗️ CSIS System Architecture Diagram

## 📊 Complete System Overview

```
╔═══════════════════════════════════════════════════════════════════════════╗
║                        CSIS - COMPLETE ARCHITECTURE                        ║
╚═══════════════════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────────────────┐
│                          INPUT LAYER                                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  📹 Camera 1        📹 Camera 2        📹 Camera 3        📹 Camera 4   │
│  (Webcam/CCTV)     (Webcam/CCTV)     (Webcam/CCTV)     (Webcam/CCTV)   │
│       │                  │                  │                  │         │
│       └──────────────────┴──────────────────┴──────────────────┘         │
│                              │                                           │
│                    Video Stream (30 FPS)                                 │
│                              │                                           │
└──────────────────────────────┼───────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      BACKEND - AI ENGINE                                 │
│                    (FastAPI + Python)                                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │  STEP 1: Frame Capture (OpenCV)                                │    │
│  │  • Capture frame from video stream                             │    │
│  │  • Resize to optimal resolution                                │    │
│  │  • Process every 15 frames (0.5 sec intervals)                 │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                              │                                           │
│                              ▼                                           │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │  STEP 2: Object Detection (YOLOv8)                             │    │
│  │  ┌──────────────────────────────────────────────────────┐     │    │
│  │  │  Input: Video Frame                                  │     │    │
│  │  │         ↓                                             │     │    │
│  │  │  YOLOv8 Neural Network                               │     │    │
│  │  │         ↓                                             │     │    │
│  │  │  Object Classification (COCO Dataset)                │     │    │
│  │  │         ↓                                             │     │    │
│  │  │  Output: Bounding Boxes + Confidence Scores          │     │    │
│  │  └──────────────────────────────────────────────────────┘     │    │
│  │                                                                 │    │
│  │  Detected Objects:                                              │    │
│  │  • person (class 0) → Worker                                   │    │
│  │  • car (class 2) → Vehicle                                     │    │
│  │  • truck (class 7) → Vehicle                                   │    │
│  │  • bus (class 5) → Vehicle                                     │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                              │                                           │
│                              ▼                                           │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │  STEP 3: Near-Miss Detection                                   │    │
│  │  ┌──────────────────────────────────────────────────────┐     │    │
│  │  │  For each Worker:                                    │     │    │
│  │  │    For each Vehicle:                                 │     │    │
│  │  │      Calculate center points:                        │     │    │
│  │  │        worker_center = ((x1+x2)/2, (y1+y2)/2)       │     │    │
│  │  │        vehicle_center = ((x1+x2)/2, (y1+y2)/2)      │     │    │
│  │  │                                                       │     │    │
│  │  │      Calculate Euclidean distance:                   │     │    │
│  │  │        distance = √[(x₂-x₁)² + (y₂-y₁)²]           │     │    │
│  │  │                                                       │     │    │
│  │  │      If distance < 100 pixels:                       │     │    │
│  │  │        → NEAR MISS DETECTED                          │     │    │
│  │  └──────────────────────────────────────────────────────┘     │    │
│  │                                                                 │    │
│  │  Example:                                                       │    │
│  │  Worker at (220, 150), Vehicle at (300, 180)                  │    │
│  │  Distance = √[(300-220)² + (180-150)²] = 85.4 pixels         │    │
│  │  85.4 < 100 → ALERT TRIGGERED                                 │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                              │                                           │
│                              ▼                                           │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │  STEP 4: Risk Scoring Engine                                   │    │
│  │  ┌──────────────────────────────────────────────────────┐     │    │
│  │  │  risk_score = 0                                      │     │    │
│  │  │                                                       │     │    │
│  │  │  IF near_miss detected:                              │     │    │
│  │  │    risk_score += 30 points                           │     │    │
│  │  │                                                       │     │    │
│  │  │  IF worker in hazard zone:                           │     │    │
│  │  │    risk_score += 40 points                           │     │    │
│  │  │                                                       │     │    │
│  │  │  IF worker fall detected:                            │     │    │
│  │  │    risk_score += 80 points                           │     │    │
│  │  │                                                       │     │    │
│  │  │  IF fire detected:                                   │     │    │
│  │  │    risk_score += 100 points                          │     │    │
│  │  │                                                       │     │    │
│  │  │  total_risk = min(risk_score, 100)                   │     │    │
│  │  └──────────────────────────────────────────────────────┘     │    │
│  │                                                                 │    │
│  │  Severity Classification:                                       │    │
│  │  • 0-30:   Low      (Green)                                    │    │
│  │  • 31-60:  Medium   (Orange)                                   │    │
│  │  • 61-80:  High     (Red)                                      │    │
│  │  • 81-100: Critical (Dark Red) → IERRE Protocol               │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                              │                                           │
│                              ▼                                           │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │  STEP 5: Data Packaging                                        │    │
│  │  {                                                              │    │
│  │    "camera_id": 1,                                             │    │
│  │    "workers_count": 4,                                         │    │
│  │    "vehicles_count": 1,                                        │    │
│  │    "risk_score": 65,                                           │    │
│  │    "severity": "high",                                         │    │
│  │    "incidents": [...],                                         │    │
│  │    "frame": "base64_image",                                    │    │
│  │    "timestamp": "2024-01-15T10:45:23Z"                        │    │
│  │  }                                                              │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                              │                                           │
│                              ▼                                           │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │  STEP 6: Database Logging (SQLite)                             │    │
│  │  • Log incident details                                        │    │
│  │  • Save risk scores                                            │    │
│  │  • Store timestamps                                            │    │
│  │  • Record camera info                                          │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                              │                                           │
└──────────────────────────────┼───────────────────────────────────────────┘
                               │
                    WebSocket (Real-time)
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    FRONTEND - REACT DASHBOARD                            │
│                      (http://localhost:3000)                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │  DASHBOARD VIEW                                                │    │
│  │  ┌──────────────┬──────────────┐  ┌─────────────────────┐    │    │
│  │  │  Camera 1    │  Camera 2    │  │   LIVE ALERTS       │    │    │
│  │  │  [Live Feed] │  [Live Feed] │  │   🚨 Critical       │    │    │
│  │  │  Risk: 65    │  Risk: 30    │  │   ⚠️  High          │    │    │
│  │  │  👷 4 👷      │  👷 2 👷      │  │   ⚡ Medium         │    │    │
│  │  │  🚗 1 🚗      │  🚗 0 🚗      │  │                     │    │    │
│  │  ├──────────────┼──────────────┤  └─────────────────────┘    │    │
│  │  │  Camera 3    │  Camera 4    │                              │    │
│  │  │  [Live Feed] │  [Live Feed] │  ┌─────────────────────┐    │    │
│  │  │  Risk: 45    │  Risk: 20    │  │  INCIDENT TIMELINE  │    │    │
│  │  │  👷 3 👷      │  👷 1 👷      │  │  10:45 Near Miss    │    │    │
│  │  │  🚗 1 🚗      │  🚗 0 🚗      │  │  10:32 Zone Viol.   │    │    │
│  │  └──────────────┴──────────────┘  │  10:15 PPE Missing  │    │    │
│  │                                     └─────────────────────┘    │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                              │                                           │
│                              ▼                                           │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │  NOTIFICATION SYSTEM                                           │    │
│  │  ┌──────────────────────────────────────────────────────┐     │    │
│  │  │  IF severity == "critical" OR "high":                │     │    │
│  │  │    → Browser Push Notification                       │     │    │
│  │  │    → Sound Alert (beep tone)                         │     │    │
│  │  │    → Visual Flash                                    │     │    │
│  │  │                                                       │     │    │
│  │  │  IF severity == "critical":                          │     │    │
│  │  │    → IERRE PROTOCOL ACTIVATED                        │     │    │
│  │  │       ✅ Alarm activation                            │     │    │
│  │  │       ✅ Supervisor notification                     │     │    │
│  │  │       ✅ Evacuation alert                            │     │    │
│  │  │       ✅ Emergency services contact                  │     │    │
│  │  └──────────────────────────────────────────────────────┘     │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════════════╗
║                          DATA FLOW SUMMARY                                 ║
╚═══════════════════════════════════════════════════════════════════════════╝

Camera → OpenCV → YOLOv8 → Distance Calc → Risk Score → WebSocket → React → Alert

⏱️  TIMING:
• Frame Capture: 30 FPS
• Detection: Real-time
• Distance Calc: Instant
• WebSocket Update: Every 0.5 seconds
• Dashboard Refresh: Real-time
• Alert Trigger: < 50ms

📊 METRICS:
• Detection Confidence: > 50%
• Near-Miss Threshold: 100 pixels
• Risk Levels: 4 (Low/Medium/High/Critical)
• Cameras: 4 simultaneous
• Update Rate: 2 Hz (every 0.5 sec)

🔬 SCIENTIFIC BASIS:
• Object Detection: YOLOv8 (COCO dataset, 80 classes)
• Distance Calculation: Euclidean formula
• Risk Assessment: Point-based accumulation
• Severity Classification: Threshold-based

✅ EXPLAINABLE AI:
Every decision can be traced:
1. Detection → YOLO confidence + bounding box
2. Near-Miss → Distance calculation with coordinates
3. Risk Score → Point assignment with formula
4. Alert → Threshold comparison with logic

```

---

## 🎯 Key System Components

### 1. Input Layer
- Multiple camera sources (webcam/CCTV)
- 30 FPS video streaming
- Real-time frame capture

### 2. AI Detection Engine
- YOLOv8 neural network
- COCO dataset (80 classes)
- Object classification
- Bounding box generation

### 3. Safety Logic
- Euclidean distance calculation
- Near-miss detection (< 100px)
- Hazard zone checking
- Fall detection

### 4. Risk Assessment
- Point-based scoring
- Multiple incident types
- Severity classification
- Threshold-based alerts

### 5. Communication Layer
- WebSocket real-time updates
- JSON data format
- Bi-directional communication
- Low latency (< 50ms)

### 6. User Interface
- React dashboard
- Live camera feeds
- Real-time metrics
- Interactive charts

### 7. Alert System
- Browser notifications
- Sound alerts
- Visual indicators
- IERRE emergency protocol

### 8. Data Storage
- SQLite database
- Incident logging
- Risk history
- Analytics data

---

**CSIS - Complete AI Safety Monitoring System** 🛡️
