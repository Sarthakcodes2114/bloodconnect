import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Shield, Eye, EyeOff } from 'lucide-react';
import '../App.css';

function HospitalLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/hospitals/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('hospitalToken', data.token);
        localStorage.setItem('hospitalInfo', JSON.stringify(data.hospital));
        navigate('/hospital-dashboard');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Connection failed');
    }
  };

  return (
    <div className="login-page section-container">
      <div className="form-container" style={{ maxWidth: '600px' }}>
        <h2 className="form-title">Hospital <span>Login</span></h2>
        {error && <div className="error-message" style={{ color: '#ff4d4d', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Hospital Email</label>
            <div className="input-icon-wrapper">
              <Mail className="input-icon" size={20} />
              <input type="email" placeholder="Enter email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-icon-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                className={showPassword ? "password-input" : ""}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          <button type="submit" className="submit-btn" style={{ marginTop: '1rem' }}>Login to Portal</button>
        </form>
        <p style={{ marginTop: '1.5rem', textAlign: 'center', color: '#ccc' }}>
          Registered Hospital? <Link to="/register-hospital" style={{ color: '#ff4d4d', textDecoration: 'none' }}>Register New Hospital</Link>
        </p>
      </div>
    </div>
  );
}

export default HospitalLogin;
