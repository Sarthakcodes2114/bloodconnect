/**
 * useDonor Hook (Presenter)
 * Manages donor data and operations
 */

import { useState, useCallback } from 'react';
import donorService from '../services/donorService';
import { ApiError } from '../services/apiClient';

export function useDonor() {
  const [donors, setDonors] = useState([]);
  const [donor, setDonor] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchDonors = useCallback(async (bloodGroup) => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await donorService.searchDonorsByBloodGroup(bloodGroup);
      setDonors(results);
      return results;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to search donors';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchAllDonors = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await donorService.getAllDonors();
      setDonors(results);
      return results;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to fetch donors';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchDonorById = useCallback(async (donorId) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await donorService.getDonorById(donorId);
      setDonor(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to fetch donor';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchCurrentProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await donorService.getCurrentDonorProfile();
      setDonor(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to fetch profile';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (donorId, updateData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await donorService.updateDonorProfile(donorId, updateData);
      setDonor(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to update profile';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const recordDonation = useCallback(async (donorId, donationData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await donorService.recordDonation(donorId, donationData);
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to record donation';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    // State
    donors,
    donor,
    isLoading,
    error,

    // Actions
    searchDonors,
    fetchAllDonors,
    fetchDonorById,
    fetchCurrentProfile,
    updateProfile,
    recordDonation,
    clearError: () => setError(null),
  };
}
