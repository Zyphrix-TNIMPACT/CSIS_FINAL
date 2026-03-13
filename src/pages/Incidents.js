import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Flame, Users, Car, Clock, Camera, ArrowLeft, Filter } from 'lucide-react';
import './Incidents.css';

const Incidents = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/incidents/recent?limit=50');
      const data = await response.json();
      
      if (data.incidents) {
        setIncidents(data.incidents);
      }
    } catch (error) {
      console.error('Error fetching incidents:', error);
      // Mock data for demo
      setIncidents([
        { id: 1, time: new Date().toISOString(), camera: 'Camera 1', type: 'no_ppe', severity: 'high', description: 'Worker without safety helmet detected' },
        { id: 2, time: new Date(Date.now() - 300000).toISOString(), camera: 'Camera 2', type: 'near_miss', severity: 'medium', description: 'Vehicle near worker zone' },
        { id: 3, time: new Date(Date.now() - 600000).toISOString(), camera: 'Camera 3', type: 'fire', severity: 'critical', description: 'Fire detected in Zone B' }
      ]);
    }
  };

  const filteredIncidents = filter === 'all' 
    ? incidents 
    : incidents.filter(inc => inc.severity === filter);

  const getIncidentIcon = (type) => {
    switch(type) {
      case 'fire': return Flame;
      case 'no_ppe': return Users;
      case 'near_miss': return Car;
      default: return AlertTriangle;
    }
  };

  return (
    <div className="incidents-page">
      <nav className="top-nav">
        <div className="nav-left">
          <div className="logo">
            <img src="/logo.png" alt="CSIS" className="nav-logo" />
            <span>CSIS</span>
          </div>
          <div className="nav-links">
            <a href="#" onClick={() => navigate('/dashboard')}>Dashboard</a>
            <a href="#" onClick={() => navigate('/cameras')}>Cameras</a>
            <a href="#" onClick={() => navigate('/digital-twin')}>Digital Twin</a>
            <a href="#" className="active">Incidents</a>
            <a href="#" onClick={() => navigate('/analytics')}>Analytics</a>
            <a href="#" onClick={() => navigate('/settings')}>Settings</a>
          </div>
        </div>
        <button className="logout-btn" onClick={() => navigate('/login')}>Logout</button>
      </nav>

      <div className="incidents-content">
        <div className="page-header">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={20} />
          </button>
          <h1>Incident Center</h1>
        </div>

        <div className="filter-bar">
          <Filter size={20} />
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
          <button className={filter === 'critical' ? 'active' : ''} onClick={() => setFilter('critical')}>Critical</button>
          <button className={filter === 'high' ? 'active' : ''} onClick={() => setFilter('high')}>High</button>
          <button className={filter === 'medium' ? 'active' : ''} onClick={() => setFilter('medium')}>Medium</button>
          <button className={filter === 'low' ? 'active' : ''} onClick={() => setFilter('low')}>Low</button>
        </div>

        <div className="incidents-grid">
          {filteredIncidents.map((incident, index) => {
            const Icon = getIncidentIcon(incident.type);
            return (
              <motion.div
                key={incident.id}
                className={`incident-card ${incident.severity}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="incident-header">
                  <Icon size={24} className="incident-icon" />
                  <span className={`severity-badge ${incident.severity}`}>
                    {incident.severity.toUpperCase()}
                  </span>
                </div>
                <h3>{incident.type.replace('_', ' ').toUpperCase()}</h3>
                <p className="incident-description">{incident.description}</p>
                <div className="incident-meta">
                  <div className="meta-item">
                    <Camera size={16} />
                    <span>{incident.camera}</span>
                  </div>
                  <div className="meta-item">
                    <Clock size={16} />
                    <span>{new Date(incident.time).toLocaleString()}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Incidents;
