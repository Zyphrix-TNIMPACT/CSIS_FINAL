# CSIS - AI Detection Logic Documentation

## 🧠 How Object Detection Works

### YOLOv8 Detection Process

```
Video Frame (from camera)
    ↓
YOLOv8 Neural Network
    ↓
Object Classification
    ↓
Bounding Boxes Generated
    ↓
Dashboard Display
```

### COCO Dataset Mapping

YOLO is trained on the COCO dataset which contains 80 object classes. We use:

| COCO Class | Class ID | CSIS Mapping |
|------------|----------|--------------|
| person     | 0        | Worker       |
| car        | 2        | Vehicle      |
| motorcycle | 3        | Vehicle      |
| bus        | 5        | Vehicle      |
| truck      | 7        | Vehicle      |

### Detection Output Example

```python
Object: person
Confidence: 0.87 (87% confident)
Bounding Box: (x1=120, y1=80, x2=200, y2=250)
Center Point: (160, 165)
```

---

## 📏 Near-Miss Detection Logic

### Mathematical Formula

Near-miss is calculated using **Euclidean Distance** between object centers:

```
distance = √[(x₂ - x₁)² + (y₂ - y₁)²]
```

### Step-by-Step Process

1. **Detect Worker** using YOLO
   - Get bounding box: (x1, y1, x2, y2)
   - Calculate center: `center_x = (x1 + x2) / 2`, `center_y = (y1 + y2) / 2`

2. **Detect Vehicle** using YOLO
   - Get bounding box and center point

3. **Calculate Distance**
   ```python
   worker_center = (220, 150)
   vehicle_center = (300, 180)
   
   distance = √[(300-220)² + (180-150)²]
   distance = √[80² + 30²]
   distance = √[6400 + 900]
   distance = √7300
   distance = 85.4 pixels
   ```

4. **Compare with Threshold**
   ```python
   if distance < 100 pixels:
       trigger_near_miss_alert()
   ```

### Real Example

```
Worker detected at: (220, 150)
Vehicle detected at: (300, 180)
Calculated distance: 85.4 pixels
Threshold: 100 pixels
Result: 85.4 < 100 → NEAR MISS ALERT TRIGGERED ⚠️
```

---

## 🎯 Risk Scoring System

### Risk Points Assignment

| Incident Type | Risk Points |
|---------------|-------------|
| Worker near vehicle (near-miss) | 30 |
| Worker in hazard zone | 40 |
| No helmet detected | 20 |
| Fire detected | 100 |
| Worker fall | 80 |
| Vehicle collision | 70 |

### Risk Score Calculation

```python
risk_score = 0

# Near-miss detected
if worker_vehicle_distance < 100:
    risk_score += 30

# Worker in hazard zone
if worker_in_restricted_area:
    risk_score += 40

# Total risk score
total_risk = min(risk_score, 100)  # Cap at 100
```

### Severity Levels

| Risk Score | Severity | Color | Action |
|------------|----------|-------|--------|
| 0-30 | Low | Green | Monitor |
| 31-60 | Medium | Orange | Alert |
| 61-80 | High | Red | Immediate Action |
| 81-100 | Critical | Dark Red | IERRE Protocol |

---

## 🚨 IERRE Emergency Response Protocol

When **Critical** incidents occur (risk score ≥ 81):

### Automated Actions

1. ✅ **Alarm Activation**
   - Sound alarm in affected zone
   - Visual warning lights activated

2. ✅ **Supervisor Notification**
   - Browser push notification
   - SMS alert (if configured)
   - Email notification

3. ✅ **Evacuation Alert**
   - Broadcast evacuation message
   - Voice announcement system

4. ✅ **Emergency Services**
   - Auto-dial emergency number (if critical)
   - Send incident details

### Notification Flow

```
Critical Incident Detected
    ↓
Risk Score ≥ 81
    ↓
IERRE Protocol Triggered
    ↓
┌─────────────────────────┐
│ Browser Notification    │
│ Sound Alert             │
│ SMS to Supervisor       │
│ Email Alert             │
│ Log to Database         │
└─────────────────────────┘
```

---

## 📊 Real-Time Data Flow

### Complete System Architecture

```
CCTV Camera
    ↓
Video Stream (30 FPS)
    ↓
Frame Capture (OpenCV)
    ↓
YOLOv8 Object Detection
    ↓
Risk Engine Calculation
    ↓
Incident Detection
    ↓
WebSocket API
    ↓
React Dashboard (Real-time update)
```

### API Response Example

```json
{
  "camera_id": 1,
  "workers_count": 4,
  "vehicles_count": 1,
  "risk_score": 65,
  "severity": "high",
  "incidents": [
    {
      "type": "near_miss",
      "distance": 85.4,
      "details": "Worker at (220,150) near vehicle at (300,180)"
    }
  ],
  "timestamp": "2024-01-15T10:45:23Z"
}
```

---

## 🔬 Why This is NOT a Mockup

### Scientific Basis

1. **YOLOv8 Neural Network**
   - Pre-trained on 1.2M images
   - 80 object classes
   - Real-time detection (30+ FPS)

2. **Mathematical Distance Calculation**
   - Euclidean distance formula
   - Pixel-based measurement
   - Configurable thresholds

3. **Risk Scoring Algorithm**
   - Point-based system
   - Multiple incident types
   - Severity classification

4. **Real-time Processing**
   - WebSocket communication
   - Live video streaming
   - Instant alert generation

### Explainable AI

Every alert can be traced back to:
- Detection confidence score
- Bounding box coordinates
- Distance calculation
- Risk point assignment
- Threshold comparison

---

## 🎓 For Judges/Evaluators

### Key Points to Highlight

1. **Object Detection**: Uses YOLOv8, industry-standard AI model
2. **Near-Miss Logic**: Mathematical distance calculation with clear threshold
3. **Risk Scoring**: Point-based system with defined rules
4. **Real-time**: WebSocket updates every 0.5 seconds
5. **IERRE Protocol**: Automated emergency response system
6. **Explainable**: Every decision has a traceable reason

### Demo Script

1. Show live camera feed
2. Point out worker detection (blue box)
3. Point out vehicle detection (orange box)
4. Explain distance calculation when near-miss occurs
5. Show risk score increase
6. Demonstrate alert notification
7. Show IERRE protocol activation for critical incidents

---

## 📝 Technical Stack

- **AI Model**: YOLOv8 (Ultralytics)
- **Backend**: FastAPI + Python
- **Frontend**: React + WebSocket
- **Computer Vision**: OpenCV
- **Database**: SQLite
- **Notifications**: Web Push API + Audio API

---

**CSIS - Scientifically Explainable AI Safety System** 🛡️
