/**
 * Donation History Page - Hospital Portal
 * Displays past donation records with filtering and pagination
 */

import React, { useEffect, useState } from 'react';
import { useDonationHistory } from '../presenters/useDonationHistory';
import { BLOOD_GROUPS } from '../utils/helpers';
import '../App.css';

function DonationHistory() {
  const {
    history,
    patientHistory,
    pagination,
    isLoading,
    error,
    filters,
    fetchHistory,
    fetchByBloodGroup,
    fetchPatientHistory,
    exportAsCSV,
    exportPatientCSV,
    goToPage,
    clearError
  } = useDonationHistory();

  const [selectedBloodGroup, setSelectedBloodGroup] = useState(null);
  const [historyTab, setHistoryTab] = useState('donor'); // 'donor', 'patient'

  // Load history on component mount
  useEffect(() => {
    fetchHistory();
    const info = localStorage.getItem('hospitalInfo');
    if (info) {
      const hospital = JSON.parse(info);
      fetchPatientHistory(hospital.name);
    }
  }, []);

  const handleFilterByBloodGroup = async (e) => {
    const bloodGroup = e.target.value;
    setSelectedBloodGroup(bloodGroup || null);
    clearError();

    if (bloodGroup) {
      await fetchByBloodGroup(bloodGroup);
    } else {
      await fetchHistory();
    }
  };

  const handleExport = () => {
    try {
      if (historyTab === 'donor') {
        exportAsCSV();
      } else {
        exportPatientCSV();
      }
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  return (
    <div className="donation-history-page">
      <div className="history-container">
        <h2 className="page-title">Hospital <span>History</span></h2>
        
        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <button 
            onClick={() => setHistoryTab('donor')}
            className={historyTab === 'donor' ? 'submit-btn' : 'donate-btn active-tab'}
            style={{ width: 'auto', padding: '0.5rem 1rem', background: historyTab === 'donor' ? 'var(--primary)' : 'transparent' }}
          >
            Donor History
          </button>
          <button 
            onClick={() => setHistoryTab('patient')}
            className={historyTab === 'patient' ? 'submit-btn' : 'donate-btn active-tab'}
            style={{ width: 'auto', padding: '0.5rem 1rem', background: historyTab === 'patient' ? 'var(--primary)' : 'transparent' }}
          >
            Patient History
          </button>
        </div>

        {/* Filters */}
        <div className="filters-section" style={{ marginBottom: '2rem' }}>
          {historyTab === 'donor' && (
            <div className="filter-group">
              <label>Filter by Blood Group:</label>
              <select
                value={selectedBloodGroup || ''}
                onChange={handleFilterByBloodGroup}
                disabled={isLoading}
              >
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map(group => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleExport}
            disabled={isLoading || (historyTab === 'donor' ? history.length === 0 : patientHistory.length === 0)}
            className="submit-btn"
            style={{ marginLeft: historyTab === 'donor' ? '1rem' : '0' }}
          >
            📥 Export {historyTab === 'donor' ? 'Donations' : 'Patient Data'} as CSV
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="loading-message">
            <p>Loading donation history...</p>
          </div>
        )}

        {/* History Tables */}
        {!isLoading && (
          historyTab === 'donor' ? (
            history.length > 0 ? (
              <div className="history-table-wrapper">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Donor Name</th>
                      <th>Blood Group</th>
                      <th>Donation Date</th>
                      <th>Units</th>
                      <th>Location</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((record, index) => (
                      <tr key={record.id || index}>
                        <td>{record.donorName}</td>
                        <td className="blood-group-badge">
                          <span className="badge">{record.bloodGroup}</span>
                        </td>
                        <td>{new Date(record.donationDate).toLocaleDateString()}</td>
                        <td>{record.units}</td>
                        <td>{record.location}</td>
                        <td>
                          <span className={`status-badge status-${record.status.toLowerCase()}`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <p>No donation history found</p>
                {selectedBloodGroup && (
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    No donations for blood group {selectedBloodGroup}
                  </p>
                )}
              </div>
            )
          ) : (
            patientHistory.length > 0 ? (
              <div className="history-table-wrapper">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Patient Name</th>
                      <th>Blood Group</th>
                      <th>Urgency</th>
                      <th>Phone</th>
                      <th>Date Fulfilled</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patientHistory.map((request, index) => (
                      <tr key={request._id || index}>
                        <td>{request.patientName}</td>
                        <td className="blood-group-badge">
                          <span className="badge">{request.bloodGroup}</span>
                        </td>
                        <td>
                          <span style={{ 
                            color: request.urgency === 'Emergency' ? '#ff4d4d' : request.urgency === 'Urgent' ? '#ffa502' : '#2ed573',
                            fontWeight: 'bold'
                          }}>
                            {request.urgency}
                          </span>
                        </td>
                        <td>{request.phone}</td>
                        <td>{new Date(request.updatedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <p>No fulfilled patient requests found</p>
              </div>
            )
          )
        )}

        {/* Pagination */}
        {pagination.total > 1 && (
          <div className="pagination-section" style={{ marginTop: '2rem' }}>
            <button
              onClick={() => goToPage(pagination.current - 1)}
              disabled={pagination.current === 1 || isLoading}
              className="pagination-btn"
            >
              ← Previous
            </button>

            <div className="page-info">
              Page {pagination.current} of {pagination.total} (Total: {pagination.totalRecords} records)
            </div>

            <button
              onClick={() => goToPage(pagination.current + 1)}
              disabled={pagination.current === pagination.total || isLoading}
              className="pagination-btn"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default DonationHistory;
