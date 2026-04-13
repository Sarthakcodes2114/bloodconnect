import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, LogOut, Hospital as HospitalIcon, Clock, History, PlusSquare } from 'lucide-react';
import '../App.css';
import DonationHistory from './DonationHistory';

function HospitalDashboard() {
  const [pendingDonations, setPendingDonations] = useState([]);
  const [patientRequests, setPatientRequests] = useState([]);
  const [hospitalInfo, setHospitalInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('donations'); // 'donations', 'camp', 'patients', 'history'
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('hospitalToken');
    const info = localStorage.getItem('hospitalInfo');

    if (!token || !info) {
      navigate('/hospital-login');
      return;
    }

    const infoObj = JSON.parse(info);
    setHospitalInfo(infoObj);
    fetchPendingDonations(infoObj.name);
  }, [navigate]);

  const fetchPendingDonations = async (name) => {
    try {
      const hName = name || hospitalInfo?.name;
      if (!hName) return;

      const response = await fetch(`http://localhost:5000/api/hospitals/pending-donations?hospitalName=${encodeURIComponent(hName)}`);
      const data = await response.json();
      if (response.ok) {
        setPendingDonations(data);
      }
    } catch (error) {
      console.error('Error fetching donations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientRequests = async (name) => {
    try {
      setLoading(true);
      const hName = name || hospitalInfo?.name;
      if (!hName) return;

      const response = await fetch(`http://localhost:5000/api/hospitals/patient-requests?hospitalName=${encodeURIComponent(hName)}`);
      const data = await response.json();
      if (response.ok) {
        setPatientRequests(data);
      }
    } catch (error) {
      console.error('Error fetching patient requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (donationId) => {
    try {
      const response = await fetch('http://localhost:5000/api/hospitals/approve-donation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donationId, hospitalId: hospitalInfo.name })
      });
      if (response.ok) {
        alert('Donation Approved!');
        setPendingDonations(pendingDonations.filter(d => d._id !== donationId));
      }
    } catch (error) {
      alert('Approval failed');
    }
  };

  const handleFulfillRequest = async (requestId) => {
    try {
      const response = await fetch('http://localhost:5000/api/hospitals/fulfill-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId })
      });
      if (response.ok) {
        alert('Blood successfully provided to patient!');
        setPatientRequests(patientRequests.filter(r => r._id !== requestId));
      }
    } catch (error) {
      alert('Fulfillment failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('hospitalToken');
    localStorage.removeItem('hospitalInfo');
    navigate('/hospital-login');
  };

  return (
    <div className="section-container">
      <div className="admin-dashboard-header">
        <div className="header-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <HospitalIcon size={32} color="var(--primary)" />
            <h2>Hospital <span>Portal</span></h2>
          </div>
          <p>Welcome, <strong>{hospitalInfo?.name}</strong>. Verify blood donations and issue certificates.</p>
        </div>
        <div className="dashboard-nav-btns">
          <button
            className={activeTab === 'donations' ? 'submit-btn' : 'donate-btn active-tab'}
            onClick={() => setActiveTab('donations')}
            style={{
              background: activeTab === 'donations' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.08)',
              border: activeTab === 'donations' ? 'none' : '1px solid var(--glass-border)'
            }}
          >
            <Clock size={18} /> Pending Donations
          </button>
          <button
            className={activeTab === 'camp' ? 'submit-btn' : 'donate-btn active-tab'}
            onClick={() => setActiveTab('camp')}
            style={{
              background: activeTab === 'camp' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.08)',
              border: activeTab === 'camp' ? 'none' : '1px solid var(--glass-border)'
            }}
          >
            <PlusSquare size={18} /> Register Camp
          </button>
          <button
            className={activeTab === 'patients' ? 'submit-btn' : 'donate-btn active-tab'}
            onClick={() => { setActiveTab('patients'); fetchPatientRequests(); }}
            style={{
              background: activeTab === 'patients' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.08)',
              border: activeTab === 'patients' ? 'none' : '1px solid var(--glass-border)'
            }}
          >
            <PlusSquare size={18} /> Patient Data Base
          </button>
          <button
            className={activeTab === 'history' ? 'submit-btn' : 'donate-btn active-tab'}
            onClick={() => setActiveTab('history')}
            style={{
              background: activeTab === 'history' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.08)',
              border: activeTab === 'history' ? 'none' : '1px solid var(--glass-border)'
            }}
          >
            <History size={18} /> History
          </button>
          <button className="logout-btn" onClick={handleLogout} style={{ borderRadius: '50px' }}><LogOut size={18} /> Logout</button>
        </div>
      </div>

      <div className="donor-table-wrapper" style={{ background: 'rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(25px)', borderRadius: '20px', padding: '1rem' }}>
        {activeTab === 'camp' ? (
          <div>
            <h3 style={{ padding: '1.5rem', margin: 0, textAlign: 'center' }}>Register <span>Blood Camp</span> Event</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                const res = await fetch('http://localhost:5000/api/hospitals/camp', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    hospitalName: hospitalInfo?.name,
                    campName: e.target.campName.value,
                    date: e.target.date.value,
                    location: e.target.location.value,
                    description: e.target.description.value
                  })
                });
                if (res.ok) {
                  alert('Blood camp registered successfully! It is now visible to users.');
                  e.target.reset();
                  setActiveTab('donations');
                } else {
                  const data = await res.json();
                  alert(data.message || 'Failed to register camp');
                }
              } catch (err) {
                alert('Network error');
              }
            }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0 1.5rem 1.5rem', maxWidth: '600px', margin: '0 auto' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Camp Name</label>
                <input
                  name="campName"
                  placeholder="e.g. Summer Blood Drive"
                  required
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }}
                  onChange={(e) => {
                    e.target.value = e.target.value.replace(/\d/g, '');
                  }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Date & Time</label>
                <input type="datetime-local" name="date" required style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Exact Location</label>
                <input name="location" placeholder="Camp Location / Address" required style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Description (Optional)</label>
                <textarea name="description" placeholder="Any instructions for donors..." style={{ background: 'rgba(255,255,255,0.05)', color: 'white', minHeight: '80px' }} />
              </div>
              <button type="submit" className="submit-btn" style={{ marginTop: '1rem' }}>Register Camp</button>
            </form>
          </div>
        ) : activeTab === 'patients' ? (
          <>
            <h3 style={{ padding: '1.5rem', margin: 0 }}>Patient Blood <span>Requests</span> (Pending Fulfillment)</h3>
            {loading ? (
              <div style={{ padding: '3rem', textAlign: 'center' }}>Loading patient database...</div>
            ) : patientRequests.length === 0 ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: '#888' }}>
                <CheckCircle size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>No patient blood requests found for your hospital.</p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Patient Name</th>
                    <th>Blood Group</th>
                    <th>Urgency</th>
                    <th>Phone</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {patientRequests.map(request => (
                    <tr key={request._id}>
                      <td className="donor-name">{request.patientName}</td>
                      <td><span className="blood-badge">{request.bloodGroup}</span></td>
                      <td>
                        <span style={{ 
                          color: request.urgency === 'Emergency' ? '#ff4d4d' : request.urgency === 'Urgent' ? '#ffa502' : '#2ed573',
                          fontWeight: 'bold'
                        }}>
                          {request.urgency}
                        </span>
                      </td>
                      <td>{request.phone}</td>
                      <td>
                        <button
                          className="submit-btn"
                          onClick={() => handleFulfillRequest(request._id)}
                          style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', width: 'auto' }}
                        >
                          Approve Successful Delivery
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        ) : activeTab === 'history' ? (
          <DonationHistory />
        ) : (
          <>
            <h3 style={{ padding: '1.5rem', margin: 0 }}>Donors Coming to <span>Donate</span></h3>
            {loading ? (
              <div style={{ padding: '3rem', textAlign: 'center' }}>Loading schedule...</div>
            ) : pendingDonations.length === 0 ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: '#888' }}>
                <CheckCircle size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>No donors are currently scheduled to donate.</p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Donor Name</th>
                    <th>Blood Group</th>
                    <th>Phone</th>
                    <th>Donation Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingDonations.map(donation => (
                    <tr key={donation._id}>
                      <td className="donor-name">{donation.donorId?.name}</td>
                      <td><span className="blood-badge">{donation.donorId?.bloodGroup}</span></td>
                      <td>{donation.donorId?.phone}</td>
                      <td>{new Date(donation.date).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="submit-btn"
                          onClick={() => handleApprove(donation._id)}
                          style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', width: 'auto' }}
                        >
                          Mark Donated & Issue Certificate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default HospitalDashboard;
