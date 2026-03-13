import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Bell, Camera, Shield, Users, Save, Check, X } from 'lucide-react';
import './Settings.css';

const Settings = () => {
  const navigate = useNavigate();
  const [saveStatus, setSaveStatus] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', email: '', role: 'Supervisor' });
  
  const [settings, setSettings] = useState({
    alertThreshold: 70,
    autoAlert: true,
    soundAlerts: true,
    emailNotifications: true,
    detectionSensitivity: 'medium',
    recordIncidents: true,
    cameraResolution: '720p',
    frameRate: 30
  });

  const [users, setUsers] = useState([
    { id: 1, username: 'Safety Officer', email: 'admin@csis.com', role: 'Admin' },
    { id: 2, username: 'Supervisor', email: 'supervisor@csis.com', role: 'Supervisor' }
  ]);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/settings');
      if (response.ok) {
        const data = await response.json();
        if (data.settings) {
          setSettings(data.settings);
        }
      }
    } catch (error) {
      console.log('Using default settings');
    }
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setSaveStatus('');
  };

  const handleSave = async () => {
    try {
      setSaveStatus('saving');
      
      const response = await fetch('http://localhost:8000/api/settings/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      if (response.ok) {
        setSaveStatus('success');
        applySettings();
        setTimeout(() => setSaveStatus(''), 3000);
      } else {
        setSaveStatus('error');
        setTimeout(() => setSaveStatus(''), 3000);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const applySettings = () => {
    console.log(`✅ Alert threshold set to: ${settings.alertThreshold}%`);
    console.log(`✅ Detection sensitivity: ${settings.detectionSensitivity}`);
    console.log(`✅ Camera resolution: ${settings.cameraResolution}`);
    console.log(`✅ Frame rate: ${settings.frameRate} FPS`);
    
    if (settings.autoAlert && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('CSIS Settings Updated', {
        body: 'Your settings have been saved and applied successfully.',
        icon: '/logo192.png'
      });
    }
  };

  const testAlert = () => {
    if (settings.soundAlerts) {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 600;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    }

    if (settings.autoAlert && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('🚨 Test Alert', {
          body: 'This is a test alert from CSIS. Your alert system is working!',
          icon: '/logo192.png',
          requireInteraction: false
        });
      } else {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('🚨 Test Alert', {
              body: 'This is a test alert from CSIS. Your alert system is working!',
              icon: '/logo192.png'
            });
          }
        });
      }
    }
  };

  const handleAddUser = () => {
    if (newUser.username && newUser.email) {
      const user = {
        id: users.length + 1,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      };
      setUsers([...users, user]);
      setNewUser({ username: '', email: '', role: 'Supervisor' });
      setShowAddUser(false);
      
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('User Added', {
          body: `${user.username} has been added as ${user.role}`,
          icon: '/logo192.png'
        });
      }
    }
  };

  const handleRemoveUser = (userId) => {
    if (window.confirm('Are you sure you want to remove this user?')) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  return (
    <div className="settings-page">
      <nav className="top-nav">
        <div className="nav-left">
          <div className="logo">
            <img src="/logo.png" alt="CSIS" className="nav-logo" />
            <span>CSIS</span>
          </div>
          <div className="nav-links">
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/dashboard'); }}>Dashboard</a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/cameras'); }}>Cameras</a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/digital-twin'); }}>Digital Twin</a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/incidents'); }}>Incidents</a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/analytics'); }}>Analytics</a>
            <a href="#" className="active">Settings</a>
          </div>
        </div>
        <button className="logout-btn" onClick={() => navigate('/login')}>Logout</button>
      </nav>

      <div className="settings-content">
        <div className="page-header">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={20} />
          </button>
          <h1>System Settings</h1>
        </div>

        <div className="settings-grid">
          <motion.div
            className="settings-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="card-header">
              <Bell size={24} />
              <h2>Alert Settings</h2>
            </div>
            
            <div className="setting-item">
              <label>Risk Alert Threshold</label>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={settings.alertThreshold}
                onChange={(e) => handleChange('alertThreshold', e.target.value)}
              />
              <span className="value">{settings.alertThreshold}%</span>
            </div>

            <div className="setting-item">
              <label>Automatic Alerts</label>
              <label className="toggle">
                <input 
                  type="checkbox" 
                  checked={settings.autoAlert}
                  onChange={(e) => handleChange('autoAlert', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <label>Sound Alerts</label>
              <div className="setting-controls">
                <label className="toggle">
                  <input 
                    type="checkbox" 
                    checked={settings.soundAlerts}
                    onChange={(e) => handleChange('soundAlerts', e.target.checked)}
                  />
                  <span className="slider"></span>
                </label>
                <button className="test-btn" onClick={testAlert}>
                  Test Alert
                </button>
              </div>
            </div>

            <div className="setting-item">
              <label>Email Notifications</label>
              <label className="toggle">
                <input 
                  type="checkbox" 
                  checked={settings.emailNotifications}
                  onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </motion.div>

          <motion.div
            className="settings-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="card-header">
              <Shield size={24} />
              <h2>Detection Settings</h2>
            </div>
            
            <div className="setting-item">
              <label>Detection Sensitivity</label>
              <select 
                value={settings.detectionSensitivity}
                onChange={(e) => handleChange('detectionSensitivity', e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="setting-item">
              <label>Record Incidents</label>
              <label className="toggle">
                <input 
                  type="checkbox" 
                  checked={settings.recordIncidents}
                  onChange={(e) => handleChange('recordIncidents', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </motion.div>

          <motion.div
            className="settings-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="card-header">
              <Camera size={24} />
              <h2>Camera Settings</h2>
            </div>
            
            <div className="setting-item">
              <label>Camera Resolution</label>
              <select 
                value={settings.cameraResolution}
                onChange={(e) => handleChange('cameraResolution', e.target.value)}
              >
                <option value="480p">480p</option>
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
              </select>
            </div>

            <div className="setting-item">
              <label>Frame Rate (FPS)</label>
              <input 
                type="number" 
                min="15" 
                max="60" 
                value={settings.frameRate}
                onChange={(e) => handleChange('frameRate', e.target.value)}
              />
            </div>
          </motion.div>

          <motion.div
            className="settings-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="card-header">
              <Users size={24} />
              <h2>User Management</h2>
            </div>
            
            <div className="user-list">
              {users.map(user => (
                <div key={user.id} className="user-item">
                  <div className="user-info">
                    <strong>{user.username}</strong>
                    <span>{user.email}</span>
                  </div>
                  <div className="user-actions">
                    <span className="user-role">{user.role}</span>
                    {user.id > 2 && (
                      <button 
                        className="remove-user-btn"
                        onClick={() => handleRemoveUser(user.id)}
                        title="Remove user"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            {showAddUser ? (
              <div className="add-user-form">
                <input
                  type="text"
                  placeholder="Username"
                  value={newUser.username}
                  onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                  className="user-input"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="user-input"
                />
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className="user-select"
                >
                  <option value="Supervisor">Supervisor</option>
                  <option value="Admin">Admin</option>
                  <option value="Operator">Operator</option>
                </select>
                <div className="form-actions">
                  <button className="cancel-btn" onClick={() => setShowAddUser(false)}>
                    Cancel
                  </button>
                  <button className="confirm-btn" onClick={handleAddUser}>
                    Add User
                  </button>
                </div>
              </div>
            ) : (
              <button className="add-user-btn" onClick={() => setShowAddUser(true)}>+ Add User</button>
            )}
          </motion.div>
        </div>

        <motion.button
          className={`save-btn ${saveStatus}`}
          onClick={handleSave}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={saveStatus === 'saving'}
        >
          {saveStatus === 'saving' && (
            <>
              <div className="spinner"></div>
              Saving...
            </>
          )}
          {saveStatus === 'success' && (
            <>
              <Check size={20} />
              Saved Successfully!
            </>
          )}
          {saveStatus === 'error' && (
            <>
              <X size={20} />
              Error Saving
            </>
          )}
          {!saveStatus && (
            <>
              <Save size={20} />
              Save Settings
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
};

export default Settings;
