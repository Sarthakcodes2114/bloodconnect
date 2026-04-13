import React, { useState, useEffect } from 'react';
import './LoadingScreen.css';
import logo from '../assets/logo.png';

const LoadingScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const duration = 6000; // 6 seconds for a slower, more deliberate feel
    const intervalTime = 30; // update every 30ms
    const totalSteps = duration / intervalTime;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      
      // Easing calculation for non-linear, smooth filling
      const t = currentStep / totalSteps;
      const easedProgress = t * (2 - t); // Ease out quad
      
      const newProgress = Math.min(Math.floor(easedProgress * 100), 100);
      setProgress(newProgress);

      if (currentStep >= totalSteps) {
        clearInterval(interval);
        setTimeout(() => {
          setIsFading(true);
          setTimeout(() => {
            if(onComplete) onComplete();
          }, 800); // 800ms fadeout transition
        }, 300); // Brief pause at 100%
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className={`loading-screen ${isFading ? 'fade-out' : ''}`}>
      <div className="loader-container">
        <div className="loading-logo-container">
          <img src={logo} alt="BloodConnect Logo" className="loading-logo" />
        </div>
        
        <div className="test-tube-wrapper">
          {/* Tube Cap/Lip */}
          <div className="tube-cap"></div>
          {/* Main Tube */}
          <div className="test-tube">
            <div className="reflection"></div>
            
            <div 
              className="liquid"
              style={{ height: `${progress === 0 ? 5 : progress}%` }}
            >
              <div className="wave"></div>
              <div className="wave wave2"></div>
              <div className="bubbles"></div>
            </div>
          </div>
        </div>
        
        <div className="loading-info">
          <div className="heartbeat-pulse">
            <svg viewBox="0 0 24 24" fill="none" stroke="#e63946" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <div className="loading-text">
            <span>Loading...</span>
            <span className="percentage">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
