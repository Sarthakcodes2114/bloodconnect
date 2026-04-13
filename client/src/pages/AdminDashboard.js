import React, { useState, useEffect } from 'react';
import { Trash2, Shield, Users, LogOut, HeartHandshake, Eye, EyeOff, Lock, ShieldCheck, XCircle, Ban, Check, Building2 } from 'lucide-react';
import './AdminDashboard.css';

function AdminDashboard() {
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [adminList, setAdminList] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUsername, setAdminUsername] = useState(localStorage.getItem('adminUsername') || 'Administrator');
  const [activeTab, setActiveTab] = useState('donors');
  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [camps, setCamps] = useState([]);
  const [donations, setDonations] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [selectedDonorDetails, setSelectedDonorDetails] = useState(null);
  const [selectedCampFilter, setSelectedCampFilter] = useState(null);
  const [loading, setLoading] = useState(true);



  const fetchData = async () => {
    setLoading(true);
    try {
      const donorRes = await fetch('http://localhost:5000/api/donors');
      const donorData = await donorRes.json();
      setDonors(donorData);
      const requestRes = await fetch('http://localhost:5000/api/requests');
      const requestData = await requestRes.json();
      setRequests(requestData);
      const hospitalRes = await fetch('http://localhost:5000/api/hospitals');
      setHospitals(await hospitalRes.json());
      const campRes = await fetch('http://localhost:5000/api/hospitals/camps');
      setCamps(await campRes.json());
      const donRes = await fetch('http://localhost:5000/api/donors/all-donations');
      setDonations(await donRes.json());
      const adminUsersRes = await fetch('http://localhost:5000/api/admin-users');
      setAdmins(await adminUsersRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    const fetchAdminList = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/auth/admins');
        const data = await res.json();
        setAdminList(data);
        if (data.length > 0) setUsername(data[0].username);
      } catch (err) {
        console.error('Failed to load admins');
      }
    };

    const isAdmin = localStorage.getItem('adminToken') === 'true';
    if (isAdmin) {
      setIsAuthenticated(true);
      const user = localStorage.getItem('adminUsername');
      if (user) setAdminUsername(user);
      fetchData();
    } else {
      fetchAdminList();
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (response.ok) {
        setIsAuthenticated(true);
        localStorage.setItem('adminToken', 'true');
        localStorage.setItem('adminUsername', data.username);
        window.dispatchEvent(new Event('storage'));
        window.location.reload();
      } else {
        alert(data.message || 'Incorrect Password');
      }
    } catch (err) {
      alert('Login service unavailable');
    }
  };

  const handleDeleteDonor = async (id) => {
    if (window.confirm('Are you sure you want to delete this donor?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/donors/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setDonors(donors.filter(donor => donor._id !== id));
        }
      } catch (error) {
        console.error('Error deleting donor:', error);
      }
    }
  };

  const handleDeleteRequest = async (id) => {
    if (window.confirm('Are you sure you want to delete this blood request?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/requests/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setRequests(requests.filter(req => req._id !== id));
        }
      } catch (error) {
        console.error('Error deleting request:', error);
      }
    }
  };

  const handleDeleteHospital = async (id) => {
    if (window.confirm('Are you sure you want to delete this hospital?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/hospitals/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setHospitals(hospitals.filter(h => h._id !== id));
        }
      } catch (error) {
        console.error('Error deleting hospital:', error);
      }
    }
  };

  const handleUpdateAdmin = async (e) => {
    e.preventDefault();
    const { _id, username, email, password } = editingAdmin;
    try {
      const response = await fetch(`http://localhost:5000/api/admin-users/${_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password: password || undefined })
      });
      if (response.ok) {
        alert('Admin details updated!');
        setEditingAdmin(null);
        fetchData();
      }
    } catch (error) {
      alert('Update failed');
    }
  };

  const handleDeleteAdmin = async (id) => {
    if (window.confirm('Are you sure you want to delete this admin?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/admin-users/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setAdmins(admins.filter(a => a._id !== id));
        }
      } catch (error) {
        console.error('Error deleting admin:', error);
      }
    }
  };

  const handleApproveDonation = async (id) => {
    try {
      const response = await fetch('http://localhost:5000/api/hospitals/approve-donation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donationId: id, hospitalId: 'Admin' })
      });
      if (response.ok) {
        setDonations(donations.map(d => d._id === id ? { ...d, status: 'Completed' } : d));
      }
    } catch (error) {
      console.error('Error approving donation:', error);
    }
  };

  const handleRejectDonation = async (id) => {
    try {
      const response = await fetch('http://localhost:5000/api/hospitals/reject-donation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donationId: id })
      });
      if (response.ok) {
        setDonations(donations.map(d => d._id === id ? { ...d, status: 'Rejected' } : d));
      }
    } catch (error) {
      console.error('Error rejecting donation:', error);
    }
  };

  const handleBlockDonor = async (id) => {
    if (!id) return;
    if (window.confirm('Are you sure you want to BLOCK this user? This will delete their account.')) {
      try {
        const response = await fetch(`http://localhost:5000/api/donors/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setDonors(donors.filter(donor => donor._id !== id));
          setDonations(donations.filter(d => (d.donorId?._id || d.donorId) !== id));
          setRequests(requests.filter(r => r.donorId !== id));
          alert('User blocked and account deleted.');
        }
      } catch (error) {
        console.error('Error blocking donor:', error);
      }
    }
  };

  const handleRejectRequest = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/requests/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Rejected' })
      });
      if (response.ok) {
        setRequests(requests.map(r => r._id === id ? { ...r, status: 'Rejected' } : r));
      }
    } catch (err) {
      console.error('Error rejecting request:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    window.dispatchEvent(new Event('storage'));
    window.location.reload();
  };

  const handleShowDonorDetails = (donor) => {
    const donorDonations = donations.filter(d => d.donorId?._id === donor._id);
    const completedDonations = donorDonations.filter(d => d.status === 'Completed');
    const totalUnits = completedDonations.reduce((acc, curr) => acc + (curr.units || 0), 0);
    const firstSuccessfulDonation = completedDonations.sort((a, b) => new Date(a.date) - new Date(b.date))[0];

    setSelectedDonorDetails({
      ...donor,
      history: donorDonations,
      count: completedDonations.length,
      totalUnits,
      approvalDate: firstSuccessfulDonation ? firstSuccessfulDonation.updatedAt || firstSuccessfulDonation.date : null
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-login-container">
        <div className="form-container">
          <div className="admin-header">
            <Shield size={40} color="var(--primary)" />
            <h2 className="form-title">Admin <span>Portal</span></h2>
          </div>
          <p className="admin-subtitle">Enter password to access dashboard</p>
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Select Admin User</label>
              <div className="input-icon-wrapper">
                <Users className="input-icon" size={20} />
                <select 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    padding: '0.8rem 1rem 0.8rem 2.8rem',
                    borderRadius: '8px',
                    appearance: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {adminList.map(adm => <option key={adm._id} value={adm.username} style={{ background: '#1a1a1a' }}>{adm.username}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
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
            <button type="submit" className="submit-btn" style={{ marginTop: '1rem' }}>Unlock Dashboard</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard section-container">
      <div className="dashboard-header glass-card" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.5rem 2rem',
        marginBottom: '2rem',
        borderRadius: '16px',
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div className="user-avatar" style={{
            width: '60px',
            height: '60px',
            background: 'linear-gradient(135deg, #ff4d4d, #a30000)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(255, 77, 77, 0.5)'
          }}>
            <Shield size={30} color="white" />
          </div>
          <div className="user-details">
            <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'white' }}>Welcome, <span>{adminUsername}</span></h2>
            <p style={{ margin: '0.2rem 0 0', opacity: 0.7, color: 'white' }}>System Overview & Control Panel</p>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Quick Logout</span>
        </button>
      </div>

      <div className="dashboard-stats">
        <div
          className="stat-card"
          onClick={() => setActiveTab('donors')}
          style={{
            cursor: 'pointer',
            borderColor: activeTab === 'donors' ? 'var(--primary)' : 'var(--glass-border)',
            boxShadow: activeTab === 'donors' ? '0 0 20px rgba(230, 57, 70, 0.2)' : 'none',
            borderWidth: '2px'
          }}
        >
          <div className="stat-icon"><Users color="var(--primary)" /></div>
          <div className="stat-info">
            <h3>{donors.length}</h3>
            <p>Active Donors</p>
          </div>
        </div>
        <div
          className="stat-card"
          onClick={() => setActiveTab('requests')}
          style={{
            cursor: 'pointer',
            borderColor: activeTab === 'requests' ? 'var(--primary)' : 'var(--glass-border)',
            boxShadow: activeTab === 'requests' ? '0 0 20px rgba(230, 57, 70, 0.2)' : 'none',
            borderWidth: '2px'
          }}
        >
          <div className="stat-icon"><HeartHandshake color="var(--primary)" /></div>
          <div className="stat-info">
            <h3>{requests.length}</h3>
            <p>Blood Requests</p>
          </div>
        </div>
        <div
          className="stat-card"
          onClick={() => setActiveTab('hospitals')}
          style={{
            cursor: 'pointer',
            borderColor: activeTab === 'hospitals' ? 'var(--primary)' : 'var(--glass-border)',
            boxShadow: activeTab === 'hospitals' ? '0 0 20px rgba(230, 57, 70, 0.2)' : 'none',
            borderWidth: '2px'
          }}
        >
          <div className="stat-icon"><Building2 color="var(--primary)" /></div>
          <div className="stat-info">
            <h3>{hospitals.length}</h3>
            <p>Hospitals</p>
          </div>
        </div>
        <div
          className="stat-card"
          onClick={() => setActiveTab('camps')}
          style={{
            cursor: 'pointer',
            borderColor: activeTab === 'camps' ? 'var(--primary)' : 'var(--glass-border)',
            boxShadow: activeTab === 'camps' ? '0 0 20px rgba(230, 57, 70, 0.2)' : 'none',
            borderWidth: '2px'
          }}
        >
          <div className="stat-icon"><Shield color="var(--primary)" /></div>
          <div className="stat-info">
            <h3>{camps.length}</h3>
            <p>Camps</p>
          </div>
        </div>
      </div>

      <div className="tab-navigation">
        <button className={`tab-btn ${activeTab === 'donors' ? 'active' : ''}`} onClick={() => setActiveTab('donors')}>Donors List</button>
        <button className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>Requests</button>
        <button className={`tab-btn ${activeTab === 'hospitals' ? 'active' : ''}`} onClick={() => setActiveTab('hospitals')}>Hospitals</button>
        <button className={`tab-btn ${activeTab === 'camps' ? 'active' : ''}`} onClick={() => setActiveTab('camps')}>Camps & Donations</button>
        <button className={`tab-btn ${activeTab === 'admins' ? 'active' : ''}`} onClick={() => setActiveTab('admins')}>Manage Admins</button>
      </div>

      <div className="donor-table-wrapper">
        {loading ? (
          <div className="loading-state">Loading records...</div>
        ) : activeTab === 'donors' ? (
          donors.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Blood Group</th>
                  <th>Location</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {donors.map(donor => (
                  <tr key={donor._id}>
                    <td className="donor-name" onClick={() => handleShowDonorDetails(donor)} style={{ cursor: 'pointer', textDecoration: 'underline' }}>{donor.name}</td>
                    <td><span className="blood-badge">{donor.bloodGroup}</span></td>
                    <td>{donor.location}</td>
                    <td>{donor.phone}</td>
                    <td>
                      <button className="delete-action-btn" onClick={() => handleDeleteDonor(donor._id)}><Trash2 size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <div className="empty-state">No donors registered.</div>
        ) : activeTab === 'requests' ? (
          requests.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Blood Group</th>
                  <th>Hospital</th>
                  <th>Urgency</th>
                  <th>Status</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(req => (
                  <tr key={req._id}>
                    <td className="donor-name">{req.patientName}</td>
                    <td><span className="blood-badge">{req.bloodGroup}</span></td>
                    <td>{req.hospital}</td>
                    <td>
                      <span className={`urgency-badge ${req.urgency.toLowerCase()}`}>
                        {req.urgency}
                      </span>
                    </td>
                    <td>
                      <span className={`urgency-badge ${req.status?.toLowerCase() || 'pending'}`}>
                        {req.status || 'Pending'}
                      </span>
                    </td>
                    <td>{req.phone}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center' }}>
                        {req.status !== 'Rejected' && (
                          <button className="delete-action-btn" title="Reject Request" onClick={() => handleRejectRequest(req._id)} style={{ color: '#e74c3c', borderColor: 'rgba(231, 76, 60, 0.3)' }}><XCircle size={18} /></button>
                        )}
                        <button className="delete-action-btn" title="Delete Request" onClick={() => handleDeleteRequest(req._id)}><Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <div className="empty-state">No blood requests found.</div>
        ) : activeTab === 'hospitals' ? (
          hospitals.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Hospital Name</th>
                  <th>Location</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hospitals.map(h => (
                  <tr key={h._id}>
                    <td className="donor-name">{h.name}</td>
                    <td>{h.location}</td>
                    <td>{h.email}</td>
                    <td>{h.phone}</td>
                    <td>
                      <button className="delete-action-btn" onClick={() => handleDeleteHospital(h._id)}><Trash2 size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <div className="empty-state">No hospitals registered.</div>
        ) : activeTab === 'camps' ? (
          <div className="admin-camps-tab">
            <h3 className="admin-sub-title">Registered Blood <span>Camps</span></h3>
            {camps.length > 0 ? (
              <table className="admin-table" style={{ marginBottom: '3rem' }}>
                <thead>
                  <tr>
                    <th>Camp Name</th>
                    <th>Organizer</th>
                    <th>Location</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {camps.map(c => (
                    <tr
                      key={c._id}
                      onClick={() => setSelectedCampFilter(selectedCampFilter === c.hospitalName ? null : c.hospitalName)}
                      style={{
                        cursor: 'pointer',
                        background: selectedCampFilter === c.hospitalName ? 'rgba(230, 57, 70, 0.15)' : 'inherit',
                        transition: 'background 0.3s ease'
                      }}
                      title="Click to filter donations for this camp"
                    >
                      <td className="donor-name">{c.campName}</td>
                      <td>{c.hospitalName}</td>
                      <td>{c.location}</td>
                      <td>{new Date(c.date).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <div className="empty-state">No camps registered.</div>}

            <div style={{ height: '2rem' }}></div>
            <h3 className="admin-sub-title">
              {selectedCampFilter ? `Donations for: ${selectedCampFilter}` : 'Live Donation Records'}
              {selectedCampFilter && <span onClick={() => setSelectedCampFilter(null)} style={{ fontSize: '0.8rem', marginLeft: '1rem', cursor: 'pointer', textDecoration: 'underline', color: '#888' }}>Show All</span>}
            </h3>
            {donations.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Donor Name</th>
                    <th>Blood Group</th>
                    <th>Location / Camp</th>
                    <th>Units</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {donations
                    .filter(d => !selectedCampFilter || d.location.toLowerCase().includes(selectedCampFilter.toLowerCase()))
                    .filter(d => d.donorId && d.donorId.name) // Remove unknown users
                    .map(d => (
                      <tr key={d._id}>
                        <td className="donor-name" onClick={() => d.donorId && handleShowDonorDetails(d.donorId)} style={{ cursor: 'pointer', textDecoration: 'underline' }}>{d.donorId?.name || 'Unknown User'}</td>
                        <td><span className="blood-badge">{d.donorId?.bloodGroup || '-'}</span></td>
                        <td>{d.location}</td>
                        <td>{d.units}</td>
                        <td>
                          <span className={`urgency-badge ${d.status.toLowerCase()}`}>
                            {d.status}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center' }}>
                            {d.status === 'Pending' && (
                              <>
                                <button className="delete-action-btn" title="Approve Donation" onClick={() => handleApproveDonation(d._id)} style={{ color: '#2ecc71', borderColor: 'rgba(46, 204, 113, 0.3)' }}><Check size={18} /></button>
                                <button className="delete-action-btn" title="Reject Donation" onClick={() => handleRejectDonation(d._id)} style={{ color: '#e74c3c', borderColor: 'rgba(231, 76, 60, 0.3)' }}><XCircle size={18} /></button>
                              </>
                            )}
                            <button className="delete-action-btn" title="Block Donor" onClick={() => d.donorId && handleBlockDonor(d.donorId._id)} style={{ color: '#ff9f43', borderColor: 'rgba(255, 159, 67, 0.3)' }}><Ban size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : <div className="empty-state">No donation records found.</div>}
          </div>
        ) : activeTab === 'admins' ? (
          <div className="admin-manage-section">
            <h3 className="admin-sub-title">System <span>Administrators</span></h3>
            {editingAdmin ? (
              <div className="edit-form-card" style={{ maxWidth: '500px', margin: '2rem auto', padding: '2rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '15px' }}>
                <h4>Edit Admin: {editingAdmin.username}</h4>
                <form onSubmit={handleUpdateAdmin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                  <input placeholder="Username" value={editingAdmin.username} onChange={e => setEditingAdmin({ ...editingAdmin, username: e.target.value })} required />
                  <input placeholder="Email" value={editingAdmin.email} onChange={e => setEditingAdmin({ ...editingAdmin, email: e.target.value })} required />
                  <input type="password" placeholder="New Password (leave blank to keep current)" onChange={e => setEditingAdmin({ ...editingAdmin, password: e.target.value })} />
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button type="submit" className="submit-btn">Update Admin</button>
                    <button type="button" className="tab-btn" onClick={() => setEditingAdmin(null)}>Cancel</button>
                  </div>
                </form>
              </div>
            ) : null}

            {admins.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th style={{ textAlign: 'center' }}>Role</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map(a => (
                    <tr key={a._id}>
                      <td className="donor-name">{a.username}</td>
                      <td>{a.email}</td>
                      <td style={{ textAlign: 'center' }}><span className="blood-badge" style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.2)' }}>{a.role}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center' }}>
                          <button
                            className="delete-action-btn"
                            style={{ background: 'rgba(255,255,255,0.08)', color: 'white', width: 'auto', padding: '0 1rem', fontSize: '0.85rem' }}
                            onClick={() => setEditingAdmin({ ...a, password: '' })}
                          >
                            Edit
                          </button>
                          {admins.length > 1 && (
                            <button className="delete-action-btn" title="Delete Admin" onClick={() => handleDeleteAdmin(a._id)}><Trash2 size={16} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <div className="empty-state">No other admins found.</div>}
          </div>
        ) : null}
      </div>

      {selectedDonorDetails && (
        <div className="donor-history-overlay" onClick={() => setSelectedDonorDetails(null)}>
          <div className="donor-history-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Donor <span>Profile & History</span></h3>
              <button className="close-modal" onClick={() => setSelectedDonorDetails(null)}>&times;</button>
            </div>

            <div className="donor-info-grid">
              <div className="info-item">
                <label>Donor Name</label>
                <p>{selectedDonorDetails.name}</p>
              </div>
              <div className="info-item">
                <label>Blood Group</label>
                <p className="blood-badge" style={{ width: 'fit-content' }}>{selectedDonorDetails.bloodGroup}</p>
              </div>
              <div className="info-item">
                <label>Registration Date</label>
                <p>{new Date(selectedDonorDetails.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="info-item">
                <label>Approval Date (First Donation)</label>
                <p>{selectedDonorDetails.approvalDate ? new Date(selectedDonorDetails.approvalDate).toLocaleDateString() : 'Pending Approval'}</p>
              </div>
              <div className="info-item">
                <label>Times Donated</label>
                <p>{selectedDonorDetails.count}</p>
              </div>
              <div className="info-item">
                <label>Total Units</label>
                <p>{selectedDonorDetails.totalUnits} Units</p>
              </div>
            </div>

            <h4 className="history-subtitle">Donation Log</h4>
            <div className="history-table-wrapper">
              <table className="admin-table mini-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Location</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDonorDetails.history.length > 0 ? (
                    selectedDonorDetails.history.map(log => (
                      <tr key={log._id}>
                        <td>{new Date(log.date).toLocaleDateString()}</td>
                        <td>{log.location}</td>
                        <td>{log.units} Unit</td>
                        <td>
                          <span className={`urgency-badge ${log.status.toLowerCase()}`}>
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '1rem' }}>No donation history yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
