/**
 * Donor Service
 * Handles all donor-related API calls
 */

import apiClient from './apiClient';
import { Donor } from '../models/User';
import authService from './authService';

class DonorService {
  /**
   * Get all donors
   */
  async getAllDonors() {
    const response = await apiClient.get('/donors');
    return response.donors?.map(d => Donor.fromAPI(d)) || [];
  }

  /**
   * Get donor by ID
   */
  async getDonorById(donorId) {
    const response = await apiClient.get(`/donors/${donorId}`);
    return Donor.fromAPI(response.donor);
  }

  /**
   * Search donors by blood group
   */
  async searchDonorsByBloodGroup(bloodGroup) {
    const response = await apiClient.get(`/donors/search?bloodGroup=${bloodGroup}`);
    return response.donors?.map(d => Donor.fromAPI(d)) || [];
  }

  /**
   * Update donor profile
   */
  async updateDonorProfile(donorId, updateData) {
    const token = authService.getDonorToken();
    const response = await apiClient.put(`/donors/${donorId}`, updateData, { token });
    return Donor.fromAPI(response.donor);
  }

  /**
   * Get current donor profile (authenticated)
   */
  async getCurrentDonorProfile() {
    const token = authService.getDonorToken();
    const response = await apiClient.get('/donors/profile', { token });
    return Donor.fromAPI(response.donor);
  }

  /**
   * Record donation
   */
  async recordDonation(donorId, donationData) {
    const token = authService.getDonorToken();
    const response = await apiClient.post(`/donors/${donorId}/donations`, donationData, { token });
    return response;
  }
}

export default new DonorService();
