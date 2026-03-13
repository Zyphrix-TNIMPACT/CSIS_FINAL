import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, AlertTriangle, Flame, Layers, MapPin, Search } from 'lucide-react';
import { useNotifications } from '../utils/notificationSystem';
import './DigitalTwin.css';

const WORKER_EMOJI = '👷';
const VEHICLE_EMOJI = '🚗';

// Define mapping constants based on camera resolutions (assuming 640x480 standard test resolution)
const CAMERA_RESOLUTION = { width: 640, height: 480 };

// Factory Map coordinates mapping
// We map the camera's resolution to sections of our SVG map.
const ZONES = {
  zoneA: { id: 'zoneA', name: 'Production Floor', x: 0, y: 0, width: 400, height: 250, camera: 1 },
  zoneB: { id: 'zoneB', name: 'Assembly Line', x: 400, y: 0, width: 400, height: 250, camera: 2 },
  zoneC: { id: 'zoneC', name: 'Storage Area', x: 0, y: 250, width: 400, height: 250, camera: 3 },
  zoneD: { id: 'zoneD', name: 'Loading Dock', x: 400, y: 250, width: 400, height: 250, camera: 4 }
};

const MAP_WIDTH = 800;
const MAP_HEIGHT = 500;

const DigitalTwin = () => {
  const navigate = useNavigate();
  const notificationSystem = useNotifications();
  
  const [isConnected, setIsConnected] = useState(false);
  const [workers, setWorkers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [zoneRisks, setZoneRisks] = useState({
    zoneA: 'low', zoneB: 'low', zoneC: 'low', zoneD: 'low'
  });
  
  const [showZones, setShowZones] = useState(true);
  const [showCameras, setShowCameras] = useState(true);
  
  const wsRef = useRef(null);

  useEffect(() => {
    console.log('🔌 DigitalTwin connecting to WebSocket...');
    const ws = new WebSocket('ws://localhost:8000/ws');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('✅ DigitalTwin WebSocket connected');
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'camera_update') {
        processCameraData(data);
      } else if (data.type === 'alert') {
        addIncident(data);
      }
    };

    ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      setIsConnected(false);
    };

    ws.onclose = () => {
      console.log('🔌 WebSocket disconnected');
      setIsConnected(false);
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  const mapCameraToMapCoordinates = (cameraId, x, y) => {
    // Determine which zone this camera belongs to
    let targetZone = null;
    for (const key in ZONES) {
      if (ZONES[key].camera === cameraId || (cameraId === 'demo' && key === 'zoneA')) {
        targetZone = ZONES[key];
        break;
      }
    }

    if (!targetZone) return null; // Unmapped camera

    // Map pixel coordinates from Camera (640x480) space to Zone space
    // x, y are center point of the object in camera frame
    const mappedX = targetZone.x + (x / CAMERA_RESOLUTION.width) * targetZone.width;
    const mappedY = targetZone.y + (y / CAMERA_RESOLUTION.height) * targetZone.height;

    return { x: mappedX, y: mappedY };
  };

  const processCameraData = (data) => {
    // Extract risk score corresponding to the zone
    const cameraId = data.camera_id;
    let zoneKey = null;
    
    for (const key in ZONES) {
      if (ZONES[key].camera === cameraId || (cameraId === 'demo' && key === 'zoneA')) {
        zoneKey = key;
        break;
      }
    }

    if (zoneKey) {
       setZoneRisks(prev => ({
         ...prev,
         [zoneKey]: data.severity
       }));
    }

    // Process workers positions
    if (data.persons) {
        const mappedWorkers = data.persons.map((p, idx) => {
            const mapped = mapCameraToMapCoordinates(cameraId, p.center[0], p.center[1]);
            return {
                id: `worker_${cameraId}_${idx}`,
                x: mapped?.x || 0,
                y: mapped?.y || 0
            };
        }).filter(w => w.x !== 0 && w.y !== 0);
        
        // Overwrite standard workers array for that camera (simplistic state handling for prototype)
        // In real-world, we'd use object tracking UUIDs from YOLO
        setWorkers(prev => {
            const others = prev.filter(w => !w.id.startsWith(`worker_${cameraId}_`));
            return [...others, ...mappedWorkers];
        });
    }

    // Process vehicles positions
    if (data.vehicles) {
        const mappedVehicles = data.vehicles.map((v, idx) => {
            const mapped = mapCameraToMapCoordinates(cameraId, v.center[0], v.center[1]);
            return {
                id: `vehicle_${cameraId}_${idx}`,
                x: mapped?.x || 0,
                y: mapped?.y || 0
            };
        }).filter(v => v.x !== 0 && v.y !== 0);

        setVehicles(prev => {
            const others = prev.filter(v => !v.id.startsWith(`vehicle_${cameraId}_`));
            return [...others, ...mappedVehicles];
        });
    }
    
    // Process active incidents from frame
    if (data.incidents && data.incidents.length > 0) {
        // Find approximate position for incident (just using first person's center for demo purpose if available)
        const incidentPos = (data.persons && data.persons.length > 0) 
            ? mapCameraToMapCoordinates(cameraId, data.persons[0].center[0], data.persons[0].center[1])
            : { x: ZONES[zoneKey]?.x + 50 || 0, y: ZONES[zoneKey]?.y + 50 || 0 };
            
        // Map incident types for the map
        data.incidents.forEach(inc => {
             // Avoid duplicating existing fast incident markers by checking last few seconds
            setIncidents(prev => {
                const now = Date.now();
                // cleanup old incidents
                const recent = prev.filter(i => now - i.timestamp < 3000);
                
                // Add new
                return [...recent, {
                    id: `inc_${Date.now()}_${Math.random()}`,
                    type: inc.type,
                    x: incidentPos.x,
                    y: incidentPos.y,
                    timestamp: now,
                    severity: inc.severity
                }];
            });
        });
    }
  };

  const addIncident = (data) => {
       // Also pushed via alert websocket message
       notificationSystem.sendCriticalAlert({
         message: data.message,
         severity: data.severity
       });
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'low': return 'rgba(46, 204, 113, 0.15)'; // Green
      case 'medium': return 'rgba(243, 156, 18, 0.2)'; // Yellow
      case 'high': return 'rgba(230, 126, 34, 0.25)'; // Orange
      case 'critical': return 'rgba(231, 76, 60, 0.35)'; // Red
      default: return 'transparent';
    }
  };

  return (
    <div className="digital-twin">
      <nav className="top-nav">
        <div className="nav-left">
           <div className="logo">
             <img src="/logo.png" alt="CSIS" className="nav-logo" />
             <span>CSIS</span>
           </div>
           <div className="nav-links">
             <a href="#" onClick={(e) => { e.preventDefault(); navigate('/dashboard'); }}>Dashboard</a>
             <a href="#" onClick={(e) => { e.preventDefault(); navigate('/cameras'); }}>Cameras</a>
             <a href="#" className="active" onClick={(e) => { e.preventDefault(); navigate('/digital-twin'); }}>Digital Twin</a>
             <a href="#" onClick={(e) => { e.preventDefault(); navigate('/incidents'); }}>Incidents</a>
             <a href="#" onClick={(e) => { e.preventDefault(); navigate('/analytics'); }}>Analytics</a>
             <a href="#" onClick={(e) => { e.preventDefault(); navigate('/settings'); }}>Settings</a>
           </div>
        </div>
        <button className="logout-btn" onClick={() => navigate('/login')}>Logout</button>
      </nav>

      <div className="twin-layout">
         <aside className="twin-sidebar">
            <h2 className="sidebar-title">Digital Twin Controls</h2>
            
            <div className="control-group">
                <h3>View Layers</h3>
                <label className="toggle-label">
                    <input type="checkbox" checked={showZones} onChange={() => setShowZones(!showZones)} />
                    Show Factory Zones
                </label>
                <label className="toggle-label">
                    <input type="checkbox" checked={showCameras} onChange={() => setShowCameras(!showCameras)} />
                    Show Camera Coverage
                </label>
            </div>

            <div className="legend-panel">
                <h3>Legend</h3>
                <div className="legend-item"><span className="emoji">{WORKER_EMOJI}</span> Worker</div>
                <div className="legend-item"><span className="emoji">{VEHICLE_EMOJI}</span> Vehicle</div>
                <div className="legend-item"><Camera size={16} color="#3498db" /> Camera Marker</div>
                <div className="legend-item"><Flame size={16} color="#e74c3c" /> Critical Incident</div>
                <div className="legend-item"><AlertTriangle size={16} color="#f39c12" /> Warning</div>
            </div>

            <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
                {isConnected ? 'LIVE FEED ACTIVE' : 'CONNECTING...'}
            </div>
         </aside>

         <main className="twin-map-container">
            <div className="map-wrapper">
               {/* Map Grid and Zones */}
               <div className="factory-map" style={{ width: MAP_WIDTH, height: MAP_HEIGHT }}>
                  
                  {/* Base Floor Grid Pattern */}
                  <div className="grid-layer"></div>

                  {/* Zones Layer */}
                  <AnimatePresence>
                      {showZones && Object.values(ZONES).map(zone => (
                          <motion.div 
                              key={zone.id}
                              className={`map-zone map-zone-${zoneRisks[zone.id]}`}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1, backgroundColor: getSeverityColor(zoneRisks[zone.id]) }}
                              exit={{ opacity: 0 }}
                              style={{
                                  left: zone.x,
                                  top: zone.y,
                                  width: zone.width,
                                  height: zone.height
                              }}
                          >
                              <div className="zone-label">{zone.name}</div>
                          </motion.div>
                      ))}
                  </AnimatePresence>

                  {/* Cameras Layer */}
                  <AnimatePresence>
                      {showCameras && Object.values(ZONES).map(zone => (
                         <motion.div
                            key={`cam_${zone.id}`}
                            className="camera-marker"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            style={{ left: zone.x + 20, top: zone.y + 20 }}
                         >
                            <Camera size={20} className="camera-icon" />
                            <span className="camera-label">Cam {zone.camera}</span>
                            
                            {/* View cone visualization */}
                            <div className="camera-cone"></div>
                         </motion.div>
                      ))}
                  </AnimatePresence>

                  {/* Workers Layer */}
                  {workers.map(worker => (
                      <motion.div
                          key={worker.id}
                          className="map-entity worker-entity"
                          animate={{ left: worker.x, top: worker.y }}
                          transition={{ type: "spring", stiffness: 50, damping: 10 }}
                      >
                          {WORKER_EMOJI}
                      </motion.div>
                  ))}

                  {/* Vehicles Layer */}
                  {vehicles.map(vehicle => (
                      <motion.div
                          key={vehicle.id}
                          className="map-entity vehicle-entity"
                          animate={{ left: vehicle.x, top: vehicle.y }}
                          transition={{ type: "spring", stiffness: 40, damping: 10 }}
                      >
                          {VEHICLE_EMOJI}
                      </motion.div>
                  ))}

                  {/* Incidents Layer */}
                  <AnimatePresence>
                      {incidents.map(incident => (
                          <motion.div
                              key={incident.id}
                              className="incident-marker"
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: [1, 1.2, 1], opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              style={{ left: incident.x - 15, top: incident.y - 15 }}
                          >
                             {incident.type === 'fire' 
                                ? <Flame color="#e74c3c" size={30} className="pulse-fast" />
                                : <AlertTriangle color="#f39c12" size={30} className="pulse-medium" />
                             }
                          </motion.div>
                      ))}
                  </AnimatePresence>

               </div>
            </div>
         </main>
      </div>
    </div>
  );
};

export default DigitalTwin;
