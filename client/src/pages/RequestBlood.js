import React, { useState, useEffect } from 'react';
import { User, Droplets, MapPin, Activity, Phone } from 'lucide-react';

function RequestBlood() {
  const [formData, setFormData] = useState({
    patientName: '',
    bloodGroup: '',
    hospital: '',
    urgency: 'Normal',
    phone: '',
  });
  const [hospitals, setHospitals] = useState([]);

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/hospitals');
        const data = await response.json();
        if (response.ok) {
          setHospitals(data);
        }
      } catch (error) {
        console.error('Error fetching hospitals:', error);
      }
    };
    fetchHospitals();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (response.ok) {
        alert('Blood request submitted. We will notify nearby donors immediately.');
        setFormData({ patientName: '', bloodGroup: '', hospital: '', urgency: 'Normal', phone: '' });
      } else {
        alert('Error: ' + data.message);
      }
    } catch (error) {
      alert('Failed to connect to server. Please ensure the backend is running.');
    }
  };

  return (
    <div className="request-page">
      <div className="form-container" style={{ maxWidth: '1000px', width: '90%' }}>
        <h2 className="form-title">Request <span>Blood</span></h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Patient Name</label>
              <div className="input-icon-wrapper">
                <User className="input-icon" size={20} />
                <input 
                  type="text" 
                  placeholder="Enter patient name"
                  value={formData.patientName}
                  onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                  required 
                />
              </div>
            </div>
            <div className="form-group">
              <label>Blood Group Needed</label>
              <div className="input-icon-wrapper">
                <Droplets className="input-icon" size={20} />
                <select 
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})}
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
              <label>Hospital Name & Address</label>
              <div className="input-icon-wrapper">
                <MapPin className="input-icon" size={20} />
                <select 
                  value={formData.hospital}
                  onChange={(e) => setFormData({...formData, hospital: e.target.value})}
                  required
                >
                  <option value="">Select Registered Hospital</option>
                  {hospitals.map(h => (
                    <option key={h._id} value={h.name}>
                      {h.name} - {h.location}
                    </option>
                  ))}
                  {hospitals.length === 0 && <option disabled>Loading hospitals...</option>}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <div className="input-icon-wrapper">
                <Phone className="input-icon" size={20} />
                <input 
                  type="tel" 
                  placeholder="Enter contact number" 
                  maxLength="10"
                  value={formData.phone}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData({...formData, phone: val});
                  }}
                  required 
                />
              </div>
            </div>
            <div className="form-group full-width">
              <label>Urgency Level</label>
              <div className="urgency-options">
                <label className="urgency-label">
                  <input 
                    type="radio" 
                    name="urgency" 
                    value="Normal" 
                    checked={formData.urgency === 'Normal'}
                    onChange={(e) => setFormData({...formData, urgency: e.target.value})}
                  /> Normal
                </label>
                <label className="urgency-label">
                  <input 
                    type="radio" 
                    name="urgency" 
                    value="Urgent" 
                    checked={formData.urgency === 'Urgent'}
                    onChange={(e) => setFormData({...formData, urgency: e.target.value})}
                  /> Urgent
                </label>
                <label className="urgency-label">
                  <input 
                    type="radio" 
                    name="urgency" 
                    value="Emergency" 
                    checked={formData.urgency === 'Emergency'}
                    onChange={(e) => setFormData({...formData, urgency: e.target.value})}
                  /> Emergency
                </label>
              </div>
            </div>
          </div>
          <button type="submit" className={`submit-btn ${formData.urgency === 'Emergency' ? 'emergency-btn' : ''}`} style={{ marginTop: '1rem' }}>
            Submit Request
          </button>
        </form>
      </div>
    </div>
  );
}

export default RequestBlood;
