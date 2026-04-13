/**
 * useBloodRequest Hook (Presenter)
 * Manages blood request data and operations
 */

import { useState, useCallback } from 'react';
import bloodRequestService from '../services/bloodRequestService';
import { ApiError } from '../services/apiClient';

export function useBloodRequest() {
  const [requests, setRequests] = useState([]);
  const [request, setRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAllRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await bloodRequestService.getAllRequests();
      setRequests(results);
      return results;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to fetch requests';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchRequestsByBloodGroup = useCallback(async (bloodGroup) => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await bloodRequestService.getRequestsByBloodGroup(bloodGroup);
      setRequests(results);
      return results;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to fetch requests';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchUrgentRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await bloodRequestService.getUrgentRequests();
      setRequests(results);
      return results;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to fetch urgent requests';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchHospitalRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await bloodRequestService.getHospitalRequests();
      setRequests(results);
      return results;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to fetch hospital requests';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createRequest = useCallback(async (requestData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await bloodRequestService.createRequest(requestData);
      setRequest(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to create request';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateStatus = useCallback(async (requestId, status) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await bloodRequestService.updateRequestStatus(requestId, status);
      setRequest(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to update request';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cancelRequest = useCallback(async (requestId) => {
    setIsLoading(true);
    setError(null);

    try {
      await bloodRequestService.cancelRequest(requestId);
      setRequests(prev => prev.filter(r => r.id !== requestId));
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to cancel request';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    // State
    requests,
    request,
    isLoading,
    error,

    // Actions
    fetchAllRequests,
    fetchRequestsByBloodGroup,
    fetchUrgentRequests,
    fetchHospitalRequests,
    createRequest,
    updateStatus,
    cancelRequest,
    clearError: () => setError(null),
  };
}
