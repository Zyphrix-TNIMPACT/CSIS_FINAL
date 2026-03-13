import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, Activity, ArrowRight, Video } from 'lucide-react';
import './Cameras.css';

const Cameras = () => {
  const navigate = useNavigate();
  
  const [cameras] = useState([
    { id: 1, name: 'Production Floor', location: 'Building A - Floor 1', status: 'active', riskLevel: 'medium' },
    { id: 2, name: 'Assembly Line', location: 'Building A - Floor 2', status: 'active', riskLevel: 'low' },
    { id: 3, name: 'Loading Bay', location: 'Building B - Ground', status: 'active', riskLevel: 'high' },
    { id: 4, name: 'Storage Area', location: 'Building C - Warehouse', status: 'active', riskLevel: 'low' }
  ]);

  const getRiskColor = (level) => {
    switch(level) {
      case 'high': return '#E74C3C';
      case 'medium': return '#F39C12';
      case 'low': return '#2ECC71';
      default: return '#999';
    }
  };

  return (
    <div className="cameras-page">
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

      <div className="cameras-content">
        <div className="cameras-header">
          <div>
            <h1>Camera Directory</h1>
            <p>Select a camera to view live monitoring</p>
          </div>
          <div className="cameras-stats">
            <div className="stat-box">
              <Video size={24} />
              <div>
                <div className="stat-value">{cameras.length}</div>
                <div className="stat-label">Total Cameras</div>
              </div>
            </div>
            <div className="stat-box">
              <Activity size={24} />
              <div>
                <div className="stat-value">{cameras.filter(c => c.status === 'active').length}</div>
                <div className="stat-label">Active</div>
              </div>
            </div>
          </div>
        </div>

        <div className="cameras-grid">
          {cameras.map((camera, index) => (
            <motion.div
              key={camera.id}
              className="camera-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => navigate(`/camera/${camera.id}`)}
            >
              <div className="camera-preview">
                <Camera size={60} className="camera-icon" />
                <div className={`status-indicator ${camera.status}`}>
                  <span className="pulse"></span>
                  LIVE
                </div>
              </div>
              
              <div className="camera-info">
                <h3>Camera {camera.id}</h3>
                <h2>{camera.name}</h2>
                <p className="location">{camera.location}</p>
                
                <div className="camera-meta">
                  <div className="risk-indicator" style={{ borderColor: getRiskColor(camera.riskLevel) }}>
                    <div className="risk-dot" style={{ background: getRiskColor(camera.riskLevel) }}></div>
                    <span style={{ color: getRiskColor(camera.riskLevel) }}>
                      {camera.riskLevel.toUpperCase()} RISK
                    </span>
                  </div>
                  
                  <button className="view-btn">
                    View Live <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Cameras;
