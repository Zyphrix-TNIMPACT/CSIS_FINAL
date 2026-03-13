# 🚀 CSIS Complete Startup Guide

## Quick Start (2 Steps)

### Step 1: Start Backend (AI Detection Server)
```bash
# Open Terminal 1
cd CSIS
start_backend.bat
```

**What this does:**
- Starts FastAPI server on `http://localhost:8000`
- Loads YOLOv8 AI model
- Opens WebSocket for real-time communication
- Initializes detection engine

**Expected Output:**
```
✅ YOLOv8 model loaded successfully
📊 Using device: cuda (or cpu)
🚀 CSIS Backend Server Starting...
✅ Server ready!
```

### Step 2: Start Frontend (React Dashboard)
```bash
# Open Terminal 2
cd CSIS
npm start
```

**What this does:**
- Starts React development server
- Opens browser at `http://localhost:3000`
- Connects to backend via WebSocket
- Shows live dashboard

---

## 🎯 Complete System Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     CSIS ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Camera/Webcam                                              │
│       ↓                                                      │
│  Video Stream (30 FPS)                                      │
│       ↓                                                      │
│  Backend (FastAPI + YOLOv8)                                 │
│       ├─ Object Detection                                   │
│       ├─ Near-Miss Calculation                              │
│       ├─ Risk Scoring                                       │
│       └─ Incident Logging                                   │
│       ↓                                                      │
│  WebSocket (Real-time)                                      │
│       ↓                                                      │
│  Frontend (React Dashboard)                                 │
│       ├─ Live Camera Feed                                   │
│       ├─ Risk Meters                                        │
│       ├─ Alert Notifications                                │
│       └─ Incident Timeline                                  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 📋 System Requirements

### Backend Requirements
- Python 3.8+
- PyTorch (CPU or GPU)
- YOLOv8 model file (`yolov8n.pt`)
- Webcam or video file

### Frontend Requirements
- Node.js 14+
- npm or yarn
- Modern browser (Chrome/Firefox/Edge)

---

## 🔧 Troubleshooting

### Backend Issues

**Problem: "Python not found"**
```bash
# Install Python from python.org
# Add to PATH during installation
```

**Problem: "Module not found"**
```bash
cd backend
pip install -r requirements.txt
```

**Problem: "CUDA not available"**
```
✓ System will automatically use CPU
✓ Detection still works, just slower
```

**Problem: "Webcam not detected"**
```bash
# Check camera permissions
# Try different camera index (0, 1, 2)
# Or use video file instead
```

### Frontend Issues

**Problem: "Port 3000 already in use"**
```bash
# Option 1: Kill existing process
# Option 2: Use different port
set PORT=3001 && npm start
```

**Problem: "WebSocket connection failed"**
```
✓ Make sure backend is running first
✓ Check backend is on port 8000
✓ Refresh browser page
```

**Problem: "Notifications not working"**
```
✓ Allow browser notifications when prompted
✓ Check browser notification settings
```

---

## 🎬 Demo Walkthrough

### 1. Splash Screen (4 seconds)
- Animated CSIS logo
- "Safety in Sight" tagline
- Loading progress bar

### 2. Login Page
- Username: `admin` / Password: `admin`
- Or use Emergency Access

### 3. Dashboard (Main View)
**Show judges:**
- ✅ Live camera feeds (2x2 grid)
- ✅ Real-time object detection boxes
- ✅ Worker count (blue boxes)
- ✅ Vehicle count (orange boxes)
- ✅ Risk score meters (animated)
- ✅ Live alerts panel
- ✅ Incident timeline

**Click "How AI Detection Works" button to explain:**
- YOLOv8 object detection
- Near-miss distance calculation
- Risk scoring formula
- IERRE emergency protocol

### 4. Cameras Page
- Shows all 4 cameras
- Click any camera to view details
- Live status indicators

### 5. Camera Monitoring (Individual)
- Large camera feed
- Zoom and pause controls
- Detection statistics
- Incident timeline

### 6. Incidents Page
- Filter by severity
- View all incidents
- Detailed incident cards
- Timestamps and locations

### 7. Analytics Page
- Risk distribution pie chart
- Near-miss trends bar chart
- Top risk areas
- Incident heatmap

### 8. Settings Page
- Alert threshold configuration
- Detection sensitivity
- Camera settings
- User management

---

## 🧪 Testing Near-Miss Detection

### Manual Test Steps

1. **Start system** (backend + frontend)

2. **Position yourself in front of webcam**
   - System detects you as "Worker"
   - Blue bounding box appears

3. **Hold a large object (book/laptop)**
   - System may detect as "Vehicle" (if large enough)
   - Orange bounding box appears

4. **Move objects close together**
   - When distance < 100 pixels
   - Near-miss alert triggers
   - Risk score increases
   - Notification appears

5. **Check console logs**
   ```
   ⚠️ NEAR MISS DETECTED:
      Worker center: (220, 150)
      Vehicle center: (300, 180)
      Distance: 85.4 pixels
      Threshold: 100 pixels
   ```

### Using Video File

```python
# In backend/main.py, modify:
startCamera(1, 'static/videos/test_video.mp4')
```

---

## 📊 Key Metrics to Highlight

### Real-Time Performance
- **Detection Speed**: 30 FPS
- **Update Frequency**: Every 0.5 seconds
- **WebSocket Latency**: < 50ms
- **Risk Calculation**: Instant

### AI Accuracy
- **YOLOv8 Confidence**: 0.5 threshold (50%+)
- **Object Classes**: 80 (COCO dataset)
- **Detection Range**: 1-100 objects per frame

### System Capabilities
- **Cameras**: Up to 4 simultaneous
- **Incidents Logged**: Unlimited (SQLite)
- **Alert Types**: 7 categories
- **Risk Levels**: 4 severity levels

---

## 🎓 Presentation Script

### Opening (30 seconds)
"CSIS is an AI-powered industrial safety monitoring system that uses computer vision to detect workplace hazards in real-time."

### Demo (2 minutes)
1. Show splash screen
2. Login to dashboard
3. Point out live detection
4. Explain near-miss calculation
5. Show alert notification
6. Navigate through pages

### Technical Explanation (1 minute)
"The system uses YOLOv8 for object detection, calculates Euclidean distance between workers and vehicles, and triggers alerts when distance falls below 100 pixels. Risk scores are calculated using a point-based system, and critical incidents activate the IERRE emergency response protocol."

### Q&A Preparation
- **Q: How does it detect objects?**
  A: YOLOv8 neural network trained on COCO dataset

- **Q: What is near-miss logic?**
  A: Euclidean distance calculation with 100-pixel threshold

- **Q: Is this real or simulated?**
  A: Real AI detection with live camera feed

- **Q: How are alerts sent?**
  A: Browser notifications, sound alerts, and IERRE protocol

---

## 🔐 Default Credentials

### Admin Account
- Username: `admin`
- Password: `admin`

### Supervisor Account
- Username: `supervisor`
- Password: `supervisor`

### Emergency Access
- Code: `EMERGENCY123`

---

## 📁 Project Structure

```
CSIS/
├── backend/              # AI Detection Server
│   ├── main.py          # FastAPI server
│   ├── detection.py     # YOLOv8 detection engine
│   ├── database.py      # SQLite database
│   └── yolov8n.pt       # AI model
│
├── src/                 # React Frontend
│   ├── pages/           # All pages
│   ├── components/      # Reusable components
│   ├── utils/           # Notification system
│   └── styles/          # Global CSS
│
├── start_backend.bat    # Backend startup
├── package.json         # Frontend dependencies
└── AI_DETECTION_LOGIC.md # Technical documentation
```

---

## 🎯 Success Checklist

Before demo:
- [ ] Backend running (port 8000)
- [ ] Frontend running (port 3000)
- [ ] Webcam connected and working
- [ ] Browser notifications enabled
- [ ] All pages load correctly
- [ ] WebSocket connected (green indicator)
- [ ] Detection boxes appear on camera
- [ ] Risk scores update in real-time

---

## 🆘 Emergency Contacts

If system fails during demo:
1. Restart backend: `Ctrl+C` then `start_backend.bat`
2. Restart frontend: `Ctrl+C` then `npm start`
3. Clear browser cache: `Ctrl+Shift+Delete`
4. Check console for errors: `F12`

---

## 📞 Support

For technical issues:
- Check `TROUBLESHOOTING.md`
- Review `AI_DETECTION_LOGIC.md`
- Check backend console logs
- Check browser console (F12)

---

**CSIS - Making Industrial Workplaces Safer with AI** 🛡️

**System Status:**
✅ Real AI Detection (YOLOv8)
✅ Mathematical Near-Miss Logic
✅ Real-Time Processing
✅ Automated Alerts
✅ Emergency Response Protocol
✅ Fully Functional Prototype
