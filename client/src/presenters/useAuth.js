/**
 * useAuth Hook (Presenter)
 * Manages authentication state and operations
 */

import { useState, useCallback, useEffect } from 'react';
import authService from '../services/authService';
import { ApiError } from '../services/apiClient';

export function useAuth() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDonorLoggedIn, setIsDonorLoggedIn] = useState(false);
  const [isHospitalLoggedIn, setIsHospitalLoggedIn] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);

  // Initialize auth state
  useEffect(() => {
    const updateAuthState = () => {
      const donorInfo = authService.getDonorInfo();
      const hospitalInfo = authService.getHospitalInfo();
      const adminToken = authService.getAdminToken();

      const isDonor = !!authService.getDonorToken();
      const isHospital = !!authService.getHospitalToken();
      const isAdmin = !!adminToken;

      setIsDonorLoggedIn(isDonor);
      setIsHospitalLoggedIn(isHospital);
      setIsAdminLoggedIn(isAdmin);

      if (isDonor) {
        setUser(donorInfo);
        setUserRole('donor');
      } else if (isHospital) {
        setUser(hospitalInfo);
        setUserRole('hospital');
      } else if (isAdmin) {
        setUser({ role: 'admin' });
        setUserRole('admin');
      } else {
        setUser(null);
        setUserRole(null);
      }
    };

    updateAuthState();
    window.addEventListener('storage', updateAuthState);
    return () => window.removeEventListener('storage', updateAuthState);
  }, []);

  const donorLogin = useCallback(async (email, password) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await authService.donorLogin(email, password);
      setIsDonorLoggedIn(true);
      setIsHospitalLoggedIn(false);
      setIsAdminLoggedIn(false);
      setUser(result.donor.toJSON());
      setUserRole('donor');
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Login failed';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const hospitalLogin = useCallback(async (email, password) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await authService.hospitalLogin(email, password);
      setIsHospitalLoggedIn(true);
      setIsDonorLoggedIn(false);
      setIsAdminLoggedIn(false);
      setUser(result.hospital.toJSON());
      setUserRole('hospital');
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Login failed';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const adminLogin = useCallback(async (email, password) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await authService.adminLogin(email, password);
      setIsAdminLoggedIn(true);
      setIsDonorLoggedIn(false);
      setIsHospitalLoggedIn(false);
      setUser({ role: 'admin' });
      setUserRole('admin');
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Login failed';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const donorRegister = useCallback(async (registrationData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await authService.registerDonor(registrationData);
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Registration failed';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const hospitalRegister = useCallback(async (registrationData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await authService.registerHospital(registrationData);
      return result;
    } catch (err) {
      const errorMsg = err instanceof ApiError ? err.message : 'Registration failed';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback((userTypeToLogout) => {
    authService.logout(userTypeToLogout || userRole);
    setIsDonorLoggedIn(false);
    setIsHospitalLoggedIn(false);
    setIsAdminLoggedIn(false);
    setUser(null);
    setUserRole(null);
    setError(null);
  }, [userRole]);

  const isAuthenticated = isDonorLoggedIn || isHospitalLoggedIn || isAdminLoggedIn;

  return {
    // State
    isLoading,
    error,
    user,
    userRole,
    isDonorLoggedIn,
    isHospitalLoggedIn,
    isAdminLoggedIn,
    isAuthenticated,

    // Actions
    donorLogin,
    hospitalLogin,
    adminLogin,
    donorRegister,
    hospitalRegister,
    logout,
    clearError: () => setError(null),
  };
}
