import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { MapPin, AlertCircle, Calendar } from 'lucide-react';


function DonorDashboard() {
  const [history, setHistory] = useState([]);
  const [donorInfo, setDonorInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [bloodRequests, setBloodRequests] = useState([]);
  const [camps, setCamps] = useState([]);
  const [prefilledHospital, setPrefilledHospital] = useState('');
  const declareFormRef = useRef(null);
  const navigate = useNavigate();

  const handleFulfillRequest = (hospitalName) => {
    setPrefilledHospital(hospitalName);
    setShowSettings(false);
    setTimeout(() => {
      declareFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  useEffect(() => {
    const token = localStorage.getItem('donorToken');
    const info = localStorage.getItem('donorInfo');

    if (!token || !info) {
      navigate('/donor-login');
      return;
    }

    setDonorInfo(JSON.parse(info));
    fetchHistory(token);
    fetchPublicData();
  }, [navigate]);

  const fetchPublicData = async () => {
    try {
      const [reqRes, campRes] = await Promise.all([
        fetch('http://localhost:5000/api/requests'),
        fetch('http://localhost:5000/api/hospitals/camps')
      ]);
      if (reqRes.ok) setBloodRequests(await reqRes.json());
      if (campRes.ok) setCamps(await campRes.json());
    } catch (err) {
      console.error('Error fetching public info:', err);
    }
  };

  const fetchHistory = async (token) => {
    try {
      const response = await fetch('http://localhost:5000/api/donors/history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setHistory(data);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('donorToken');
    localStorage.removeItem('donorInfo');
    navigate('/donor-login');
  };

  const generateCertificate = (donation) => {
    if (!donorInfo) return;

    // Create new jsPDF instance (landscape orientation)
    const doc = new jsPDF('landscape');

    // Add Border
    doc.setDrawColor(230, 57, 70); // Theme red
    doc.setLineWidth(5);
    doc.rect(10, 10, 277, 190);

    // Add inner border
    doc.setLineWidth(1);
    doc.rect(15, 15, 267, 180);

    // Title
    doc.setTextColor(230, 57, 70);
    doc.setFontSize(40);
    doc.setFont("helvetica", "bold");
    doc.text("Certificate of Donation", 148, 45, null, null, "center");

    // Subtitle
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(16);
    doc.setFont("helvetica", "italic");
    doc.text("PROUDLY PRESENTED TO", 148, 65, null, null, "center");

    // Donor Name
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(32);
    doc.setFont("helvetica", "bold");
    doc.text(donorInfo.name.toUpperCase(), 148, 90, null, null, "center");

    // Underline name
    doc.setDrawColor(200, 200, 200);
    doc.line(70, 95, 226, 95);

    // Appreciation Text
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    const textLines = doc.splitTextToSize(
      `For your generous gift of life. Your voluntary blood donation at ${donation.location} on ${new Date(donation.date).toLocaleDateString()} has helped save lives and make a difference in our community.`,
      200
    );
    doc.text(textLines, 148, 120, null, null, "center");

    // Additional Info
    doc.setFontSize(12);
    doc.text(`Blood Group: ${donorInfo.bloodGroup}`, 50, 165);
    doc.text(`Units Donated: ${donation.units}`, 50, 175);

    // Signatures
    doc.line(180, 165, 250, 165);
    doc.setFont("helvetica", "bold");
    doc.text("Authorized Signature", 215, 175, null, null, "center");

    // BloodConnect Branding
    doc.setTextColor(230, 57, 70);
    doc.text("BloodConnect Foundation", 148, 190, null, null, "center");

    // Save PDF
    doc.save(`Blood_Donation_Certificate_${donorInfo.name.replace(/\s+/g, '_')}.pdf`);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header glass-card">
        <div className="user-profile">
          <div className="user-avatar">
            {donorInfo?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="user-details" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <h2 style={{ margin: 0 }}>Welcome, <span>{donorInfo?.name}</span></h2>
            <p style={{ margin: 0 }}>Blood Group: <span className="blood-badge">{donorInfo?.bloodGroup}</span></p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => setShowSettings(!showSettings)} className="logout-btn">
            {showSettings ? 'Back to Dashboard' : 'Settings'}
          </button>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </div>

      <div className="dashboard-content">
        {showSettings ? (
          <div className="history-section glass-card" style={{ marginBottom: '2rem', textAlign: 'center' }}>
            <h3>Update <span>Profile Details</span></h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                const res = await fetch('http://localhost:5000/api/donors/profile', {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('donorToken')}`
                  },
                  body: JSON.stringify({
                    name: e.target.name.value,
                    email: e.target.email.value,
                    phone: e.target.phone.value,
                    location: e.target.location.value
                  })
                });
                const data = await res.json();
                if (res.ok) {
                  alert('Profile updated successfully!');
                  setDonorInfo(data.donor);
                  localStorage.setItem('donorInfo', JSON.stringify(data.donor));
                  window.dispatchEvent(new Event('storage'));
                } else {
                  alert(data.message || 'Failed to update profile');
                }
              } catch (err) {
                console.error(err);
                alert('An error occurred');
              }
            }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.5rem 0', maxWidth: '500px', margin: '0 auto', textAlign: 'left' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Full Name</label>
                <input name="name" defaultValue={donorInfo?.name} required minLength="2" pattern="[A-Za-z\s]+" title="Name must be at least 2 letters and contain only letters and spaces" style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Email Address</label>
                <input type="email" name="email" defaultValue={donorInfo?.email} required style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Phone Number</label>
                <input name="phone" type="tel" defaultValue={donorInfo?.phone} required minLength="10" maxLength="10" pattern="\d{10}" title="Phone number must be exactly 10 digits" onInput={(e) => e.target.value = e.target.value.replace(/[^0-9]/g, '')} style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Location / Nearest City</label>
                <input name="location" defaultValue={donorInfo?.location} required style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }} />
              </div>
              <button type="submit" className="submit-btn" style={{ width: '100%', marginTop: '1rem' }}>Save Changes</button>
            </form>
          </div>
        ) : (
          <>
            <div className="history-section glass-card" style={{ marginBottom: '2rem' }} ref={declareFormRef}>
              <h3>Declare a New <span>Donation</span></h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const location = e.target.location.value;
                  const units = parseInt(e.target.units.value, 10);

                  if (units > 3) {
                    alert('You can only donate up to 3 units at a time.');
                    return;
                  }
                  if (units < 1) {
                    alert('You must donate at least 1 unit.');
                    return;
                  }

                  const res = await fetch('http://localhost:5000/api/donors/history', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${localStorage.getItem('donorToken')}`
                    },
                    body: JSON.stringify({ location, units, status: 'Pending' })
                  });
                  if (res.ok) {
                    alert('Donation declared! Waiting for hospital approval.');
                    fetchHistory(localStorage.getItem('donorToken'));
                    setPrefilledHospital('');
                    e.target.reset();
                  }
                }}
                className="form-horizontal"
                style={{ padding: '1rem 0' }}
              >
                <div className="form-group">
                  <input
                    name="location"
                    placeholder="Enter Hospital Name"
                    value={prefilledHospital}
                    onChange={(e) => setPrefilledHospital(e.target.value)}
                    required
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }}
                  />
                </div>
                <div className="form-group">
                  <select name="units" defaultValue="1" required style={{ background: 'rgba(255,255,255,0.05)', color: 'white', width: '100%', padding: '0.8rem', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px' }}>
                    <option value="1" style={{ color: 'black' }}>1</option>
                    <option value="2" style={{ color: 'black' }}>2</option>
                    <option value="3" style={{ color: 'black' }}>3</option>
                  </select>
                </div>
                <button type="submit" className="submit-btn" style={{ width: 'auto', padding: '0.8rem 2rem' }}>Declare Donation</button>
              </form>
            </div>

            <div className="history-section glass-card">
              <h3>Your Donation <span>History</span></h3>
              {history.length === 0 ? (
                <div className="empty-history">
                  <p>No donation history found. Start your journey today!</p>
                  <button className="cta-btn" onClick={() => navigate('/donate')}>Become a Donor</button>
                </div>
              ) : (
                <div className="history-table-container">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Location</th>
                        <th>Units</th>
                        <th>Status</th>
                        <th>Certificate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((item) => (
                        <tr key={item._id}>
                          <td>{new Date(item.date).toLocaleDateString()}</td>
                          <td>{item.location}</td>
                          <td>{item.units} Unit(s)</td>
                          <td>
                            <span className={`status-badge ${item.status.toLowerCase()}`}>
                              {item.status}
                            </span>
                          </td>
                          <td>
                            {item.status === 'Completed' ? (
                              <button
                                className="status-badge"
                                style={{ background: 'var(--primary)', color: 'white', border: 'none', cursor: 'pointer' }}
                                onClick={() => generateCertificate(item)}
                              >
                                Download Certificate
                              </button>
                            ) : '---'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {camps.length > 0 && (
              <div className="history-section glass-card" style={{ marginTop: '2rem' }}>
                <h3>Upcoming Blood <span>Camps</span></h3>
                <div className="public-grid">
                  {camps.map(camp => (
                    <div
                      key={camp._id}
                      className="public-card"
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleFulfillRequest(camp.hospitalName)}
                      title="Click to register your donation for this hospital's camp"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#ff4d4d', fontWeight: 'bold' }}>
                        <Calendar size={18} />
                        <span>{new Date(camp.date).toLocaleDateString()} - {new Date(camp.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <h4 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>{camp.campName}</h4>
                      <p style={{ margin: '0 0 5px 0', display: 'flex', alignItems: 'center', gap: '5px' }}><MapPin size={16} /> {camp.location}</p>
                      <p style={{ margin: 0, opacity: 0.8 }}>Organized by: {camp.hospitalName}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {bloodRequests.length > 0 && (
              <div className="history-section glass-card" style={{ marginTop: '2rem' }}>
                <h3>Urgent Blood <span>Requests</span></h3>
                <div className="public-grid">
                  {bloodRequests.map(req => (
                    <div
                      key={req._id}
                      className="public-card"
                      style={{ borderLeft: '4px solid #ff4d4d', cursor: 'pointer' }}
                      onClick={() => handleFulfillRequest(req.hospital)}
                      title="Click to declare donation for this hospital"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#ff4d4d' }}>
                        <AlertCircle size={18} />
                        <span style={{ fontWeight: 'bold' }}>{req.urgency} Urgency</span>
                      </div>
                      <h4 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>Blood Group: <span className="blood-badge">{req.bloodGroup}</span></h4>
                      <p style={{ margin: '0 0 5px 0', display: 'flex', alignItems: 'center', gap: '5px' }}><MapPin size={16} /> {req.hospital}</p>
                      <p style={{ margin: 0, opacity: 0.8 }}>Patient: {req.patientName}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </>
        )}
      </div>

      <style jsx>{`
        .dashboard-container {
          padding: 2rem;
          max-width: 1000px;
          margin: 0 auto;
          color: white;
        }
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem 2rem;
          margin-bottom: 2rem;
        }
        .user-profile {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        .user-avatar {
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, #ff4d4d, #a30000);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: bold;
          box-shadow: 0 0 15px rgba(255, 77, 77, 0.5);
        }
        .user-details h2 {
          margin: 0;
          font-size: 1.5rem;
        }
        .user-details h2 span {
          color: #ff4d4d;
        }
        .user-details p {
          margin: 0.2rem 0 0;
          opacity: 0.8;
        }
        .blood-badge {
          background: rgba(255, 77, 77, 0.2);
          color: #ff4d4d;
          padding: 0.2rem 0.6rem;
          border-radius: 4px;
          font-weight: bold;
          border: 1px solid rgba(255, 77, 77, 0.3);
        }
        .logout-btn {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          padding: 0.6rem 1.2rem;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .logout-btn:hover {
          background: #ff4d4d;
          border-color: #ff4d4d;
        }
        .glass-card {
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        }

        @media (max-width: 768px) {
          .dashboard-container {
            padding: 1rem;
          }
          .dashboard-header {
            flex-direction: column;
            gap: 1.5rem;
            padding: 1.5rem 1rem;
            text-align: center;
          }
          .user-profile {
            flex-direction: column;
            gap: 1rem;
          }
          .user-details {
            flex-direction: column !important;
            gap: 0.5rem !important;
          }
          .history-section {
            padding: 1.5rem 1rem;
            text-align: center;
          }
          .public-grid {
            grid-template-columns: 1fr;
            justify-items: center;
          }
          .public-card {
            width: 100%;
            max-width: 350px;
            text-align: left;
          }
          .form-horizontal {
            flex-direction: column;
            gap: 1rem;
            align-items: center;
          }
          .form-horizontal .form-group {
            width: 100%;
            max-width: 400px;
          }
          .form-horizontal .submit-btn {
            width: auto;
            min-width: 200px;
            margin: 0 auto;
          }
        }

        @media (max-width: 320px) {
          .dashboard-container { padding: 0.75rem; }
          .dashboard-header { padding: 1rem 0.75rem; border-radius: 12px; }
          .user-avatar { width: 50px; height: 50px; font-size: 1.2rem; }
          .user-details h2 { font-size: 1.1rem; }
          .user-details p { font-size: 0.75rem; }
          .blood-badge { padding: 0.1rem 0.4rem; }
          .history-section { padding: 1.25rem 0.75rem; border-radius: 12px; }
          .history-section h3 { font-size: 1rem; margin-bottom: 0.8rem; }
          .public-card { padding: 1rem; }
          .public-card h4 { font-size: 1.05rem; }
          .public-card p { font-size: 0.75rem; }
          .submit-btn { font-size: 0.9rem; padding: 0.7rem 1.2rem; }
        }
        .history-section {
          padding: 2rem;
        }
        .history-section h3 {
          margin-top: 0;
          margin-bottom: 1.5rem;
          font-size: 1.4rem;
        }
        .history-section h3 span {
          color: #ff4d4d;
        }
        .history-table-container {
          overflow-x: auto;
        }
        .history-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        .history-table th {
          padding: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          opacity: 0.6;
          font-weight: 500;
        }
        .history-table td {
          padding: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .status-badge {
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 500;
        }
        .status-badge.completed {
          background: rgba(76, 175, 80, 0.15);
          color: #4caf50;
        }
        .empty-history {
          text-align: center;
          padding: 3rem 0;
          opacity: 0.7;
        }
        .cta-btn {
          background: #ff4d4d;
          color: white;
          border: none;
          padding: 0.8rem 1.5rem;
          border-radius: 8px;
          margin-top: 1rem;
          cursor: pointer;
          font-weight: bold;
          transition: transform 0.2s;
        }
        .cta-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(255, 77, 77, 0.4);
        }
        .public-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-top: 1rem;
          justify-content: center;
        }
        .public-card {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 1.5rem;
          border-radius: 12px;
          transition: transform 0.2s, background 0.2s;
        }
        .public-card:hover {
          transform: translateY(-5px);
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 77, 77, 0.5);
        }
      `}</style>
    </div>
  );
}

export default DonorDashboard;
