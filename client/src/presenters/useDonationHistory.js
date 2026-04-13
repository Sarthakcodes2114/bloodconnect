/**
 * useDonationHistory Hook (Presenter)
 * Manages donation history state and operations for hospital
 */

import { useState, useCallback } from 'react';
import donationHistoryService from '../services/donationHistoryService';
import { ApiError } from '../services/apiClient';

export function useDonationHistory() {
  const [history, setHistory] = useState([]);
  const [patientHistory, setPatientHistory] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, total: 0, totalRecords: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: 'Completed', bloodGroup: null });

  const fetchHistory = useCallback(async (status = 'Completed', bloodGroup = null, page = 1, limit = 10) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await donationHistoryService.getDonationHistory(status, bloodGroup, page, limit);
      setHistory(result.history);
      setPagination(result.pagination);
      setFilters({ status, bloodGroup });
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to fetch donation history';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchByBloodGroup = useCallback(async (bloodGroup, page = 1, limit = 10) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await donationHistoryService.getDonationsByBloodGroup(bloodGroup, page, limit);
      setHistory(result.history);
      setPagination(result.pagination);
      setFilters({ status: 'Completed', bloodGroup });
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Failed to fetch donations';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchPatientHistory = useCallback(async (hospitalName) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await donationHistoryService.getPatientHistory(hospitalName);
      setPatientHistory(data);
    } catch (err) {
      setError('Failed to fetch patient history');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const exportAsCSV = useCallback(() => {
    if (history.length === 0) {
      setError('No data to export');
      return;
    }

    const csv = donationHistoryService.generateCSV(history);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `donation-history-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [history]);

  const exportPatientCSV = useCallback(() => {
    if (patientHistory.length === 0) {
      setError('No data to export');
      return;
    }

    const csv = donationHistoryService.generatePatientCSV(patientHistory);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `patient-history-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [patientHistory]);

  const goToPage = useCallback(async (pageNum) => {
    const { status, bloodGroup } = filters;
    await fetchHistory(status, bloodGroup, pageNum);
  }, [filters, fetchHistory]);

  return {
    // State
    history,
    patientHistory,
    pagination,
    isLoading,
    error,
    filters,

    // Actions
    fetchHistory,
    fetchByBloodGroup,
    fetchPatientHistory,
    exportAsCSV,
    exportPatientCSV,
    goToPage,
    clearError: () => setError(null),
  };
}
