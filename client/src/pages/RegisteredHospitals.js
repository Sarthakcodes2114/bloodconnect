import React, { useState, useEffect } from 'react';
import { Hospital, MapPin, Phone, Mail, Search } from 'lucide-react';
import './AdminDashboard.css'; // Re-use table styling for consistency

function RegisteredHospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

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
      } finally {
        setLoading(false);
      }
    };
    fetchHospitals();
  }, []);

  const filteredHospitals = hospitals.filter(h => 
    h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="section-container">
      <div className="section-header">
        <h2>Registered <span>Hospitals</span></h2>
        <p>A list of partner health centers and blood collection facilities.</p>
      </div>

      <div className="filter-bar" style={{ marginBottom: '2rem' }}>
        <div className="filter-item">
          <Search size={20} color="var(--text-muted)" />
          <input 
            type="text" 
            placeholder="Search by name or location..." 
            className="filter-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="donor-table-wrapper" style={{ background: 'rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(25px)', borderRadius: '20px' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>Loading registered facilities...</div>
        ) : filteredHospitals.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Hospital Name</th>
                <th>Location</th>
                <th>Contact Info</th>
              </tr>
            </thead>
            <tbody>
              {filteredHospitals.map(h => (
                <tr key={h._id}>
                  <td className="donor-name" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <Hospital size={18} color="var(--primary)" />
                    {h.name}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <MapPin size={16} color="#888" />
                      {h.location}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                        <Phone size={14} color="#888" />
                        {h.phone}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                        <Mail size={14} color="#888" />
                        {h.email}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: '4rem', textAlign: 'center', color: '#888' }}>
            <Hospital size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p>No hospitals found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default RegisteredHospitals;
