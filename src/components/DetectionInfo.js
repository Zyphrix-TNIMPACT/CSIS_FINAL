import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, X, Brain, Target, AlertTriangle } from 'lucide-react';
import './DetectionInfo.css';

const DetectionInfo = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button className="info-trigger" onClick={() => setIsOpen(true)}>
        <Info size={20} />
        <span>How AI Detection Works</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="info-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            
            <motion.div
              className="info-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
            >
              <div className="info-header">
                <h2>AI Detection Logic</h2>
                <button className="close-btn" onClick={() => setIsOpen(false)}>
                  <X size={24} />
                </button>
              </div>

              <div className="info-content">
                <div className="info-section">
                  <div className="section-icon">
                    <Brain size={32} />
                  </div>
                  <h3>Object Detection - YOLOv8</h3>
                  <p>YOLO (You Only Look Once) is a state-of-the-art neural network trained on COCO dataset with 80 object classes.</p>
                  
                  <div className="code-block">
                    <div className="code-title">Detection Process:</div>
                    <pre>{`Video Frame
  ↓
YOLOv8 Neural Network
  ↓
Object Classification
  ↓
Bounding Boxes Generated`}</pre>
                  </div>

                  <div className="mapping-table">
                    <div className="table-row header">
                      <span>COCO Class</span>
                      <span>CSIS Mapping</span>
                    </div>
                    <div className="table-row">
                      <span>person (class 0)</span>
                      <span className="worker">Worker</span>
                    </div>
                    <div className="table-row">
                      <span>car/truck/bus</span>
                      <span className="vehicle">Vehicle</span>
                    </div>
                  </div>
                </div>

                <div className="info-section">
                  <div className="section-icon">
                    <Target size={32} />
                  </div>
                  <h3>Near-Miss Detection</h3>
                  <p>Near-miss is calculated using Euclidean distance between object centers.</p>
                  
                  <div className="formula-box">
                    <div className="formula-title">Mathematical Formula:</div>
                    <div className="formula">
                      distance = √[(x₂ - x₁)² + (y₂ - y₁)²]
                    </div>
                  </div>

                  <div className="example-box">
                    <div className="example-title">Real Example:</div>
                    <div className="example-content">
                      <div className="example-line">
                        <span className="label">Worker center:</span>
                        <span className="value">(220, 150)</span>
                      </div>
                      <div className="example-line">
                        <span className="label">Vehicle center:</span>
                        <span className="value">(300, 180)</span>
                      </div>
                      <div className="example-line">
                        <span className="label">Distance:</span>
                        <span className="value">85.4 pixels</span>
                      </div>
                      <div className="example-line">
                        <span className="label">Threshold:</span>
                        <span className="value">100 pixels</span>
                      </div>
                      <div className="example-result">
                        85.4 &lt; 100 → <span className="alert">NEAR MISS ALERT</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="info-section">
                  <div className="section-icon">
                    <AlertTriangle size={32} />
                  </div>
                  <h3>Risk Scoring System</h3>
                  
                  <div className="risk-table">
                    <div className="risk-row">
                      <span className="incident">Worker near vehicle</span>
                      <span className="points">+30 points</span>
                    </div>
                    <div className="risk-row">
                      <span className="incident">Worker in hazard zone</span>
                      <span className="points">+40 points</span>
                    </div>
                    <div className="risk-row">
                      <span className="incident">Worker fall detected</span>
                      <span className="points">+80 points</span>
                    </div>
                    <div className="risk-row">
                      <span className="incident">Fire detected</span>
                      <span className="points">+100 points</span>
                    </div>
                  </div>

                  <div className="severity-levels">
                    <div className="severity-item low">
                      <div className="severity-bar"></div>
                      <span>0-30: Low</span>
                    </div>
                    <div className="severity-item medium">
                      <div className="severity-bar"></div>
                      <span>31-60: Medium</span>
                    </div>
                    <div className="severity-item high">
                      <div className="severity-bar"></div>
                      <span>61-80: High</span>
                    </div>
                    <div className="severity-item critical">
                      <div className="severity-bar"></div>
                      <span>81-100: Critical</span>
                    </div>
                  </div>
                </div>

                <div className="info-section ierre">
                  <h3>🚨 IERRE Emergency Protocol</h3>
                  <p>Activated when risk score ≥ 81 (Critical)</p>
                  
                  <div className="ierre-actions">
                    <div className="action">✅ Alarm activation</div>
                    <div className="action">✅ Supervisor notification</div>
                    <div className="action">✅ Evacuation alert</div>
                    <div className="action">✅ Emergency services contact</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default DetectionInfo;
