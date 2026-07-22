/**
 * Donation History Service
 * Fetch and manage donation history for hospitals
 */

import apiClient from './apiClient';
import { DonationHistory } from '../models/DonationHistory';
import authService from './authService';

class DonationHistoryService {
  /**
   * Get donation history for hospital
   * @param {string} status - Filter by donation status (completed, pending, cancelled)
   * @param {string} bloodGroup - Filter by blood group
   * @param {number} page - Pagination page number
   * @param {number} limit - Items per page
   */
  async getDonationHistory(status = 'Completed', bloodGroup = null, page = 1, limit = 10) {
    const token = authService.getHospitalToken();
    
    let endpoint = `/hospitals/history?page=${page}&limit=${limit}`;
    
    if (status && status !== 'all') {
      endpoint += `&status=${status}`;
    }
    
    if (bloodGroup) {
      endpoint += `&bloodGroup=${bloodGroup}`;
    }

    const response = await apiClient.get(endpoint, { token });
    
    return {
      history: response.history?.map(h => DonationHistory.fromAPI(h)) || [],
      pagination: response.pagination || { current: page, total: 0, totalRecords: 0 }
    };
  }

  /**
   * Get donations filtered by blood group
   */
  async getDonationsByBloodGroup(bloodGroup, page = 1, limit = 10) {
    const token = authService.getHospitalToken();
    const response = await apiClient.get(
      `/hospitals/history?bloodGroup=${bloodGroup}&page=${page}&limit=${limit}`,
      { token }
    );
    
    return {
      history: response.history?.map(h => DonationHistory.fromAPI(h)) || [],
      pagination: response.pagination || { current: page, total: 0, totalRecords: 0 }
    };
  }

  /**
   * Export donation history to CSV
   */
  generateCSV(donations) {
    const headers = ['Donor Name', 'Blood Group', 'Donation Date', 'Units', 'Location', 'Status'];
    const rows = donations.map(d => [
      d.donorName,
      d.bloodGroup,
      new Date(d.donationDate).toLocaleDateString(),
      d.units,
      d.location,
      d.status
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    return csv;
  }

  /**
   * Get patient fulfillment history
   */
  async getPatientHistory(hospitalName) {
    const response = await apiClient.get(`/hospitals/patient-history?hospitalName=${encodeURIComponent(hospitalName)}`);
    return response; // Returns the list of fulfilled BloodRequests
  }

  /**
   * Export patient history to CSV
   */
  generatePatientCSV(requests) {
    const headers = ['Patient Name', 'Blood Group', 'Urgency', 'Phone', 'Date Fulfilled'];
    const rows = requests.map(r => [
      r.patientName,
      r.bloodGroup,
      r.urgency,
      r.phone,
      new Date(r.updatedAt).toLocaleDateString()
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    return csv;
  }
}

const donationHistoryService = new DonationHistoryService();
export default donationHistoryService;
