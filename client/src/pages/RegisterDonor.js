import React, { useState } from 'react';
import { User, Mail, Droplets, Phone, MapPin, Lock, Eye, EyeOff } from 'lucide-react';

function RegisterDonor() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bloodGroup: '',
    location: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation: 2 words for name
    const words = formData.name.trim().split(/\s+/);
    if (words.length < 2) {
      alert('Full name must be at least 2 words');
      return;
    }

    // Validation: 10 digit phone
    if (formData.phone.length !== 10) {
      alert('Phone number must be exactly 10 digits');
      return;
    }

    console.log('Submitting form data:', formData);
    try {
      const response = await fetch('http://localhost:5000/api/donors/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      console.log('Server response:', { status: response.status, data });

      if (response.ok) {
        alert('SUCCESS: Thank you for registering as a donor!');
        setFormData({ name: '', email: '', phone: '', bloodGroup: '', location: '', password: '' });
      } else {
        alert('REGISTRATION FAILED: ' + (data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Fetch error:', error);
      alert('CONNECTION ERROR: Could not reach the server. Make sure the backend is running on port 5000.');
    }
  };

  return (
    <div className="register-page">
      <div className="form-container" style={{ maxWidth: '1000px', width: '90%' }}>
        <h2 className="form-title">Join as a <span>Donor</span></h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-icon-wrapper">
                <User className="input-icon" size={20} />
                <input
                  type="text"
                  placeholder="Enter your name"
                  minLength="2"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  autoComplete="off"
                />
              </div>
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-icon-wrapper">
                <Mail className="input-icon" size={20} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  autoComplete="off"
                />
              </div>
            </div>
            <div className="form-group">
              <label>Blood Group</label>
              <div className="input-icon-wrapper">
                <Droplets className="input-icon" size={20} />
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  required
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <div className="input-icon-wrapper">
                <Phone className="input-icon" size={20} />
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  maxLength="10"
                  value={formData.phone}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData({ ...formData, phone: val });
                  }}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Location</label>
              <div className="input-icon-wrapper">
                <MapPin className="input-icon" size={20} />
                <input
                  type="text"
                  placeholder="e.g. New York, NY"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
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
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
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
          </div>
          <button type="submit" className="submit-btn">Register Now</button>
        </form>
      </div>
    </div>
  );
}

export default RegisterDonor;
