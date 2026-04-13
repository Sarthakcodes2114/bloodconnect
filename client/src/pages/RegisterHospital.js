import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Hospital, Mail, Lock, Phone, MapPin, Eye, EyeOff } from 'lucide-react';
import '../App.css';

function RegisterHospital() {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', location: '', password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation: 10 digit phone
    if (formData.phone.length !== 10) {
      setError('Phone number must be exactly 10 digits');
      return;
    }

    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/hospitals/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (response.ok) {
        alert('Hospital Registered Successfully!');
        navigate('/hospital-login');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Connection failed');
    }
  };

  return (
    <div className="register-page section-container">
      <div className="form-container" style={{ maxWidth: '800px' }}>
        <h2 className="form-title">Hospital <span>Registration</span></h2>
        {error && <div className="error-message" style={{ color: '#ff4d4d', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label>Hospital Name</label>
            <div className="input-icon-wrapper">
              <Hospital className="input-icon" size={20} />
              <input 
                type="text" 
                placeholder="Hospital Name (e.g. City Hospital)" 
                value={formData.name} 
                onChange={(e) => {
                  const val = e.target.value.replace(/\d/g, ''); // Strip numbers
                  setFormData({...formData, name: val});
                  if (error) setError('');
                }} 
                required 
              />
            </div>
          </div>
          <div className="form-group">
            <label>Hospital Email</label>
            <div className="input-icon-wrapper">
              <Mail className="input-icon" size={20} />
              <input type="email" placeholder="Enter email" value={formData.email} onChange={(e) => {setFormData({...formData, email: e.target.value}); if(error) setError('');}} required />
            </div>
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <div className="input-icon-wrapper">
              <Phone className="input-icon" size={20} />
              <input 
                type="tel" 
                placeholder="10-digit number" 
                maxLength="10" 
                value={formData.phone} 
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setFormData({ ...formData, phone: val });
                  if(error) setError('');
                }} 
                required 
              />
            </div>
          </div>
          <div className="form-group">
            <label>Location</label>
            <div className="input-icon-wrapper">
              <MapPin className="input-icon" size={20} />
              <input type="text" placeholder="Enter city/address" value={formData.location} onChange={(e) => {setFormData({...formData, location: e.target.value}); if(error) setError('');}} required />
            </div>
          </div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Create Password</label>
            <div className="input-icon-wrapper">
              <Lock className="input-icon" size={20} />
              <input 
                type={showPassword ? "text" : "password"} 
                className={showPassword ? "password-input" : ""}
                placeholder="Create password" 
                value={formData.password} 
                onChange={(e) => {setFormData({...formData, password: e.target.value}); if(error) setError('');}} 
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
          <button type="submit" className="submit-btn" style={{ gridColumn: 'span 2' }}>Register Hospital</button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>Already registered? <Link to="/hospital-login" style={{ color: '#ff4d4d' }}>Login</Link></p>
      </div>
    </div>
  );
}

export default RegisterHospital;
