import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, ZoomIn, Pause, Play, Users, Car, AlertTriangle, ArrowLeft, Activity } from 'lucide-react';
import './CameraMonitoring.css';

const CameraMonitoring = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isPaused, setIsPaused] = useState(false);
  const [zoom, setZoom] = useState(1);
  const wsRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  const cameraNames = {
    '1': 'Production Floor',
    '2': 'Assembly Line',
    '3': 'Loading Bay',
    '4': 'Storage Area'
  };

  // Real-time camera data
  const [cameraData, setCameraData] = useState({
    frame: null,
    riskScore: 0,
    workers: 0,
    vehicles: 0,
    status: 'low'
  });

  // Real-time incidents
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    // Connect to WebSocket
    console.log('🔌 Connecting to WebSocket...');
    const ws = new WebSocket('ws://localhost:8000/ws');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('✅ WebSocket connected');
      setIsConnected(true);
      
      // Start this specific camera
      startCamera(parseInt(id));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      // Only process data for this camera
      if (data.camera_id === parseInt(id)) {
        if (data.type === 'camera_update') {
          setCameraData({
            frame: data.frame,
            riskScore: data.risk_score,
            workers: data.workers_count,
            vehicles: data.vehicles_count,
            status: data.severity
          });
        } else if (data.type === 'alert') {
          // Add to incidents timeline
          const newIncident = {
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            type: data.incident_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
            severity: data.severity
          };
          setIncidents(prev => [newIncident, ...prev].slice(0, 10));
        }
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

    // Fetch recent incidents for this camera
    fetchIncidents();

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [id]);

  const startCamera = async (cameraId) => {
    try {
      const formData = new FormData();
      formData.append('camera_id', String(cameraId));
      formData.append('source', String(cameraId) === '1' ? 'webcam' : '0');

      const response = await fetch('http://localhost:8000/api/camera/start', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      console.log(`📹 Camera ${cameraId}:`, result.message);
    } catch (error) {
      console.error('❌ Error starting camera:', error);
    }
  };

  const fetchIncidents = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/incidents/recent?limit=10');
      const data = await response.json();
      
      if (data.incidents) {
        const formattedIncidents = data.incidents
          .filter(inc => inc.camera === `Camera ${id}`)
          .map(inc => ({
            time: new Date(inc.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            type: inc.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
            severity: inc.severity.charAt(0).toUpperCase() + inc.severity.slice(1)
          }));
        setIncidents(formattedIncidents);
      }
    } catch (error) {
      console.error('❌ Error fetching incidents:', error);
    }
  };

  return (
    <div className="camera-monitoring">
      <nav className="top-nav">
        <div className="nav-left">
          <div className="logo">
            <img src="/logo.png" alt="CSIS" className="nav-logo" />
            <span>CSIS</span>
          </div>
          <div className="nav-links">
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/dashboard'); }}>Dashboard</a>
            <a href="#" className="active" onClick={(e) => { e.preventDefault(); navigate('/cameras'); }}>Cameras</a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/digital-twin'); }}>Digital Twin</a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/incidents'); }}>Incidents</a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/analytics'); }}>Analytics</a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/settings'); }}>Settings</a>
          </div>
        </div>
        <button className="logout-btn" onClick={() => navigate('/login')}>Logout</button>
      </nav>

      <div className="monitoring-header">
        <button className="back-btn" onClick={() => navigate('/cameras')}>
          <ArrowLeft size={20} />
        </button>
        <h1>Camera {id} - {cameraNames[id] || 'Unknown'}</h1>
        <div className="header-actions">
          <button className="btn-icon" onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? <Play size={20} /> : <Pause size={20} />}
          </button>
          <button className="btn-icon" onClick={() => setZoom(zoom === 1 ? 1.5 : 1)}>
            <ZoomIn size={20} />
          </button>
        </div>
      </div>

      <div className="monitoring-content">
        <div className="video-section">
          {!isConnected && (
            <div className="connection-status-banner">
              🔴 Connecting to backend... Make sure backend is running on port 8000
            </div>
          )}
          
          <motion.div 
            className="large-feed"
            animate={{ scale: zoom }}
            transition={{ duration: 0.3 }}
          >
            {cameraData.frame ? (
              <img 
                src={`data:image/jpeg;base64,${cameraData.frame}`} 
                alt={`Camera ${id} live feed`}
                className="live-video-feed"
                style={{ opacity: isPaused ? 0.5 : 1 }}
              />
            ) : (
              <div className="video-placeholder-large">
                <Camera size={60} />
                <div className="connecting-text">
                  {isConnected ? `Starting Camera ${id}...` : 'Connecting to backend...'}
                </div>
              </div>
            )}
          </motion.div>

          <div className="video-stats">
            <div className="stat-card">
              <div className="stat-icon risk">
                <AlertTriangle size={24} />
              </div>
              <div className="stat-info">
                <div className="stat-label">Risk Score</div>
                <div className="stat-value">{cameraData.riskScore}</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon workers">
                <Users size={24} />
              </div>
              <div className="stat-info">
                <div className="stat-label">Worker Count</div>
                <div className="stat-value">{cameraData.workers}</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon vehicles">
                <Car size={24} />
              </div>
              <div className="stat-info">
                <div className="stat-label">Vehicles</div>
                <div className="stat-value">{cameraData.vehicles}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="timeline-section">
          <h2>Incident Timeline</h2>
          <div className="timeline">
            {incidents.length > 0 ? (
              incidents.map((incident, index) => (
                <motion.div
                  key={index}
                  className={`timeline-item ${incident.severity.toLowerCase()}`}
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="timeline-time">{incident.time}</div>
                  <div className="timeline-dot" />
                  <div className="timeline-content">
                    <div className="timeline-type">{incident.type}</div>
                    <div className={`timeline-severity ${incident.severity.toLowerCase()}`}>
                      {incident.severity}
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="no-incidents">
                <Activity size={40} style={{ opacity: 0.3, marginBottom: '10px' }} />
                <p>No incidents detected yet</p>
                <p style={{ fontSize: '12px', opacity: 0.6 }}>System is monitoring...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CameraMonitoring;
