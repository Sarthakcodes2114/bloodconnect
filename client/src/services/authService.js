/**
 * Auth Service
 * Handles all authentication-related API calls
 */

import apiClient from './apiClient';
import { Donor, Hospital, Admin } from '../models/User';

class AuthService {
  /**
   * Donor Login
   */
  async donorLogin(identifier, password) {
    const response = await apiClient.post('/auth/login', {
      identifier,
      password
    });

    // Store token and parse donor data
    const token = response.token;
    const donorData = Donor.fromAPI(response.donor);

    localStorage.setItem('donorToken', token);
    localStorage.setItem('donorInfo', JSON.stringify(donorData.toJSON()));

    return { token, donor: donorData };
  }

  /**
   * Hospital Login
   */
  async hospitalLogin(email, password) {
    const response = await apiClient.post('/auth/hospital-login', {
      email,
      password
    });

    const token = response.token;
    const hospitalData = Hospital.fromAPI(response.hospital);

    localStorage.setItem('hospitalToken', token);
    localStorage.setItem('hospitalInfo', JSON.stringify(hospitalData.toJSON()));

    return { token, hospital: hospitalData };
  }

  /**
   * Admin Login
   */
  async adminLogin(email, password) {
    const response = await apiClient.post('/auth/admin-login', {
      email,
      password
    });

    const token = response.token;
    const adminData = Admin.fromAPI(response.admin);

    localStorage.setItem('adminToken', token);
    localStorage.setItem('adminInfo', JSON.stringify(adminData.toJSON()));

    return { token, admin: adminData };
  }

  /**
   * Donor Registration
   */
  async registerDonor(donorData) {
    const response = await apiClient.post('/auth/register', donorData);
    return Donor.fromAPI(response.donor);
  }

  /**
   * Hospital Registration
   */
  async registerHospital(hospitalData) {
    const response = await apiClient.post('/auth/hospital-register', hospitalData);
    return Hospital.fromAPI(response.hospital);
  }

  /**
   * Logout - Clear local storage
   */
  logout(userType = 'donor') {
    const tokenKey = userType === 'hospital' ? 'hospitalToken' : 
                     userType === 'admin' ? 'adminToken' : 'donorToken';
    const infoKey = userType === 'hospital' ? 'hospitalInfo' : 
                    userType === 'admin' ? 'adminInfo' : 'donorInfo';

    localStorage.removeItem(tokenKey);
    localStorage.removeItem(infoKey);
  }

  /**
   * Get stored donor token
   */
  getDonorToken() {
    return localStorage.getItem('donorToken');
  }

  /**
   * Get stored hospital token
   */
  getHospitalToken() {
    return localStorage.getItem('hospitalToken');
  }

  /**
   * Get stored admin token
   */
  getAdminToken() {
    return localStorage.getItem('adminToken');
  }

  /**
   * Get stored donor info
   */
  getDonorInfo() {
    const info = localStorage.getItem('donorInfo');
    return info ? JSON.parse(info) : null;
  }

  /**
   * Get stored hospital info
   */
  getHospitalInfo() {
    const info = localStorage.getItem('hospitalInfo');
    return info ? JSON.parse(info) : null;
  }

  /**
   * Verify if user is authenticated
   */
  isAuthenticated(userType = 'donor') {
    if (userType === 'hospital') {
      return !!localStorage.getItem('hospitalToken');
    } else if (userType === 'admin') {
      return !!localStorage.getItem('adminToken');
    }
    return !!localStorage.getItem('donorToken');
  }
}

const authService = new AuthService();
export default authService;
