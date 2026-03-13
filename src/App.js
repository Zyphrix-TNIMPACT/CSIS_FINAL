import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SplashScreen from './pages/SplashScreen';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import Cameras from './pages/Cameras';
import CameraMonitoring from './pages/CameraMonitoring';
import RiskAnalytics from './pages/RiskAnalytics';
import Incidents from './pages/Incidents';
import Settings from './pages/Settings';
import DigitalTwin from './pages/DigitalTwin';
import './styles/global.css';

function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) return <SplashScreen />;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/cameras" element={<Cameras />} />
        <Route path="/camera/:id" element={<CameraMonitoring />} />
        <Route path="/digital-twin" element={<DigitalTwin />} />
        <Route path="/analytics" element={<RiskAnalytics />} />
        <Route path="/incidents" element={<Incidents />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
