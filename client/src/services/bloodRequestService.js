/**
 * Blood Request Service
 * Handles all blood request related API calls
 */

import apiClient from './apiClient';
import { BloodRequest } from '../models/BloodRequest';
import authService from './authService';

class BloodRequestService {
  /**
   * Get all blood requests
   */
  async getAllRequests() {
    const response = await apiClient.get('/requests');
    return response.requests?.map(r => BloodRequest.fromAPI(r)) || [];
  }

  /**
   * Get requests by blood group
   */
  async getRequestsByBloodGroup(bloodGroup) {
    const response = await apiClient.get(`/requests/search?bloodGroup=${bloodGroup}`);
    return response.requests?.map(r => BloodRequest.fromAPI(r)) || [];
  }

  /**
   * Get urgent requests
   */
  async getUrgentRequests() {
    const response = await apiClient.get('/requests/filter?urgency=urgent');
    return response.requests?.map(r => BloodRequest.fromAPI(r)) || [];
  }

  /**
   * Create blood request (Hospital only)
   */
  async createRequest(requestData) {
    const token = authService.getHospitalToken();
    const response = await apiClient.post('/requests', requestData, { token });
    return BloodRequest.fromAPI(response.request);
  }

  /**
   * Update request status
   */
  async updateRequestStatus(requestId, status) {
    const token = authService.getHospitalToken();
    const response = await apiClient.put(`/requests/${requestId}`, { status }, { token });
    return BloodRequest.fromAPI(response.request);
  }

  /**
   * Cancel request
   */
  async cancelRequest(requestId) {
    const token = authService.getHospitalToken();
    await apiClient.delete(`/requests/${requestId}`, { token });
  }

  /**
   * Get requests for current hospital
   */
  async getHospitalRequests() {
    const token = authService.getHospitalToken();
    const response = await apiClient.get('/requests/hospital/my-requests', { token });
    return response.requests?.map(r => BloodRequest.fromAPI(r)) || [];
  }
}

export default new BloodRequestService();
