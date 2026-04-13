/**
 * Utility: Token Management
 */

export const getToken = (userType = 'donor') => {
  const key = userType === 'hospital' ? 'hospitalToken' : 
              userType === 'admin' ? 'adminToken' : 'donorToken';
  return localStorage.getItem(key);
};

export const removeToken = (userType = 'donor') => {
  const key = userType === 'hospital' ? 'hospitalToken' : 
              userType === 'admin' ? 'adminToken' : 'donorToken';
  localStorage.removeItem(key);
};

/**
 * Utility: Blood Group Validation
 */
export const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export const isValidBloodGroup = (group) => BLOOD_GROUPS.includes(group);

/**
 * Utility: Urgency Levels
 */
export const URGENCY_LEVELS = [
  { value: 'normal', label: 'Normal' },
  { value: 'urgent', label: 'Urgent' }
];

/**
 * Utility: Request Status
 */
export const REQUEST_STATUS = [
  { value: 'pending', label: 'Pending' },
  { value: 'fulfilled', label: 'Fulfilled' },
  { value: 'cancelled', label: 'Cancelled' }
];

/**
 * Utility: Date Formatting
 */
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

/**
 * Utility: Error Handling
 */
export const getErrorMessage = (error) => {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  return 'An unexpected error occurred';
};
