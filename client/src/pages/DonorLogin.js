import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import '../App.css';

function DonorLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('donorToken', data.token);
        localStorage.setItem('donorInfo', JSON.stringify(data.donor));
        navigate('/donor-dashboard');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to connect to server');
    }
  };

  return (
    <div className="login-page">
      <div className="form-container" style={{ maxWidth: '900px' }}>
        <h2 className="form-title">Donor <span>Login</span></h2>
        {error && <div className="error-message" style={{ color: '#ff4d4d', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        <form onSubmit={handleSubmit} className="form-horizontal">
          <div className="form-group">
            <label>Email or Full Name</label>
            <div className="input-icon-wrapper">
              <Mail className="input-icon" size={20} />
              <input
                type="text"
                placeholder="Enter email or name"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="off"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-icon-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                className={showPassword ? "password-input" : ""}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="off"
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
          <button type="submit" className="submit-btn">Login</button>
        </form>
        <p style={{ marginTop: '1.5rem', textAlign: 'center', color: '#ccc' }}>
          Don't have an account? <Link to="/donate" style={{ color: '#ff4d4d', textDecoration: 'none' }}>Register here</Link>
        </p>
      </div>
    </div>
  );
}

export default DonorLogin;
