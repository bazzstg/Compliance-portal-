// API Configuration and Utilities for SEZA Compliance Portal
class APIClient {
  constructor() {
    this.baseURL = 'http://localhost:3000'; // Fixed port - server runs on 3000
    this.token = this.getToken();
    console.log('APIClient initialized with token:', this.token ? 'Present' : 'Not found');
  }

  // Token management
  getToken() {
    return localStorage.getItem('seza_token');
  }

  setToken(token) {
    localStorage.setItem('seza_token', token);
    this.token = token;
  }

  removeToken() {
    localStorage.removeItem('seza_token');
    this.token = null;
  }

  getUserInfo() {
    const userStr = localStorage.getItem('seza_user');
    if (userStr) {
      return JSON.parse(userStr);
    }
    
    // Return default demo user if none exists
    const defaultUser = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@company.com',
      phone: '+254-700-123-456',
      company: 'Demo Company Ltd',
      position: 'Compliance Manager',
      bio: 'Experienced compliance professional with expertise in regulatory frameworks.',
      avatar: null,
      accountStatus: 'active',
      joinDate: '2024-01-15',
      lastLogin: new Date().toISOString()
    };
    
    // Save default user
    this.setUserInfo(defaultUser);
    return defaultUser;
  }

  setUserInfo(user) {
    localStorage.setItem('seza_user', JSON.stringify(user));
  }

  removeUserInfo() {
    localStorage.removeItem('seza_user');
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.token;
  }

  // Check if user is admin
  isAdmin() {
    const user = this.getUserInfo();
    return user && user.role === 'admin';
  }

  // Preferences Management
  getPreferences() {
    try {
      const preferences = localStorage.getItem('seza_preferences');
      return preferences ? JSON.parse(preferences) : this.getDefaultPreferences();
    } catch (error) {
      console.error('Error getting preferences:', error);
      return this.getDefaultPreferences();
    }
  }

  getDefaultPreferences() {
    return {
      // Notification preferences
      emailNotifications: true,
      smsNotifications: false,
      browserNotifications: true,
      weeklyDigest: true,
      
      // Display preferences
      darkMode: false,
      compactView: false,
      language: 'en',
      timezone: 'Africa/Nairobi',
      
      // Security preferences
      twoFactorAuth: false,
      sessionTimeout: '30',
      activityLogging: true,
      dataSharing: false,
      
      // Compliance preferences
      autoSaveDrafts: true,
      reminderTiming: '7',
      exportFormat: 'excel'
    };
  }

  updatePreferences(preferences) {
    try {
      const currentPrefs = this.getPreferences();
      const updatedPrefs = { ...currentPrefs, ...preferences };
      updatedPrefs.lastUpdated = new Date().toISOString();
      localStorage.setItem('seza_preferences', JSON.stringify(updatedPrefs));
      return { success: true, preferences: updatedPrefs };
    } catch (error) {
      console.error('Error updating preferences:', error);
      return { success: false, error: error.message };
    }
  }

  // Make HTTP request with authentication
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    // Add authorization header if token exists
    if (this.token) {
      config.headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, config);
      
      // Handle non-JSON responses
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = { message: await response.text() };
      }

      if (!response.ok) {
        // Handle authentication errors
        if (response.status === 401 || response.status === 403) {
          console.error('Auth error:', response.status, data);
          console.log('Current token:', this.token);
          // Temporarily disable auto-redirect to debug
          // this.logout();
          // window.location.href = './login.html';
          throw new Error(`Authentication failed: ${data.error || data.message || 'Unauthorized'}`);
        }
        throw new Error(data.error || data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication methods
  async login(username, password) {
    console.log('Login attempt for:', username);
    const response = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });

    console.log('Login response:', response);
    if (response.token) {
      console.log('Setting token:', response.token);
      this.setToken(response.token);
      this.setUserInfo(response.user);
      console.log('Token saved to localStorage:', localStorage.getItem('seza_token'));
    }

    return response;
  }

  async register(username, email, password, company_name) {
    const userData = { username, email, password, company_name };
    const response = await this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });

    if (response.token) {
      this.setToken(response.token);
      this.setUserInfo(response.user);
    }

    return response;
  }

  logout() {
    this.removeToken();
    this.removeUserInfo();
  }

  // User Profile methods
  async getProfile() {
    return await this.request('/api/users/profile');
  }

  async updateProfile(profileData) {
    return await this.request('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  }

  // Dashboard API
  async getDashboardStats() {
    return await this.request('/api/dashboard/stats');
  }

  async getRecentSubmissions() {
    return await this.request('/api/dashboard/recent-submissions');
  }

  // Submissions API
  async getSubmissions(filters = {}) {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    
    const query = params.toString();
    return await this.request(`/api/submissions${query ? '?' + query : ''}`);
  }

  async getSubmission(id) {
    return await this.request(`/api/submissions/${id}`);
  }

  async createSubmission(submissionData) {
    return await this.request('/api/submissions', {
      method: 'POST',
      body: JSON.stringify(submissionData)
    });
  }

  async updateSubmission(id, submissionData) {
    return await this.request(`/api/submissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(submissionData)
    });
  }

  async deleteSubmission(id) {
    return await this.request(`/api/submissions/${id}`, {
      method: 'DELETE'
    });
  }

  async submitForReview(id) {
    return await this.request(`/api/submissions/${id}/submit`, {
      method: 'POST'
    });
  }

  // General Information API
  async updateGeneralInfo(submissionId, data) {
    return await this.request(`/api/submissions/${submissionId}/general-info`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  // Business Activities API
  async getBusinessActivities(submissionId) {
    return await this.request(`/api/submissions/${submissionId}/business-activities`);
  }

  async addBusinessActivity(submissionId, activity) {
    return await this.request(`/api/submissions/${submissionId}/business-activities`, {
      method: 'POST',
      body: JSON.stringify(activity)
    });
  }

  async updateBusinessActivity(submissionId, activityId, activity) {
    return await this.request(`/api/submissions/${submissionId}/business-activities/${activityId}`, {
      method: 'PUT',
      body: JSON.stringify(activity)
    });
  }

  async deleteBusinessActivity(submissionId, activityId) {
    return await this.request(`/api/submissions/${submissionId}/business-activities/${activityId}`, {
      method: 'DELETE'
    });
  }

  // Employment Data API
  async getEmploymentData(submissionId) {
    return await this.request(`/api/submissions/${submissionId}/employment`);
  }

  async updateEmploymentData(submissionId, data) {
    return await this.request(`/api/submissions/${submissionId}/employment`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  // Investment Data API
  async updateInvestmentValues(submissionId, data) {
    return await this.request(`/api/submissions/${submissionId}/investment`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  // Sales Data API
  async updateSalesData(submissionId, type, data) {
    return await this.request(`/api/submissions/${submissionId}/${type}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  // Documents API
  async getDocuments(filters = {}) {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    
    const query = params.toString();
    return await this.request(`/api/documents${query ? '?' + query : ''}`);
  }

  async uploadDocuments(files, metadata = {}) {
    const formData = new FormData();
    
    // Add files
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }
    
    // Add metadata
    Object.keys(metadata).forEach(key => {
      formData.append(key, metadata[key]);
    });

    return await this.request('/api/documents/upload', {
      method: 'POST',
      headers: {}, // Remove Content-Type to let browser set it with boundary
      body: formData
    });
  }

  async uploadDocument(file, metadata = {}) {
    const formData = new FormData();
    formData.append('document', file);
    
    Object.keys(metadata).forEach(key => {
      formData.append(key, metadata[key]);
    });

    return await this.request('/api/documents/upload', {
      method: 'POST',
      headers: {}, // Remove Content-Type to let browser set it with boundary
      body: formData
    });
  }

  async deleteDocument(id) {
    return await this.request(`/api/documents/${id}`, {
      method: 'DELETE'
    });
  }

  // Admin API
  async getAdminSubmissions(filters = {}) {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    
    const query = params.toString();
    return await this.request(`/api/admin/submissions${query ? '?' + query : ''}`);
  }

  async reviewSubmission(id, status, comments) {
    return await this.request(`/api/admin/submissions/${id}/review`, {
      method: 'PUT',
      body: JSON.stringify({ status, comments })
    });
  }

  async getUsers(filters = {}) {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    
    const query = params.toString();
    return await this.request(`/api/admin/users${query ? '?' + query : ''}`);
  }

  async updateUserStatus(userId, isActive) {
    return await this.request(`/api/admin/users/${userId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ isActive })
    });
  }

  async getAdminDashboardStats() {
    return await this.request('/api/admin/dashboard/stats');
  }
}

// Utility functions
class UIUtils {
  static showAlert(message, type = 'info') {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm transform transition-all duration-300 translate-x-full`;
    
    // Set alert type styles
    const styles = {
      success: 'bg-green-500 text-white',
      error: 'bg-red-500 text-white',
      warning: 'bg-yellow-500 text-white',
      info: 'bg-blue-500 text-white'
    };
    
    alert.className += ` ${styles[type] || styles.info}`;
    alert.innerHTML = `
      <div class="flex items-center justify-between">
        <span>${message}</span>
        <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;
    
    document.body.appendChild(alert);
    
    // Animate in
    setTimeout(() => {
      alert.classList.remove('translate-x-full');
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      alert.classList.add('translate-x-full');
      setTimeout(() => {
        if (alert.parentElement) {
          alert.remove();
        }
      }, 300);
    }, 5000);
  }

  static showLoading(show = true) {
    let loader = document.getElementById('globalLoader');
    
    if (show && !loader) {
      loader = document.createElement('div');
      loader.id = 'globalLoader';
      loader.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
      loader.innerHTML = `
        <div class="bg-white rounded-lg p-6 flex items-center space-x-3">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span class="text-gray-700">Loading...</span>
        </div>
      `;
      document.body.appendChild(loader);
    } else if (!show && loader) {
      loader.remove();
    }
  }

  static formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
}

// Auth guard function
function requireAuth() {
  console.log('requireAuth called');
  console.log('api.token:', api.token);
  console.log('localStorage token:', localStorage.getItem('seza_token'));
  console.log('isAuthenticated result:', api.isAuthenticated());
  
  const isAuth = api.isAuthenticated();
  if (!isAuth) {
    console.log('Not authenticated - authentication check failed');
    // Remove auto-redirect to prevent infinite loops
    // window.location.href = './login.html';
    return false;
  }
  console.log('Authentication successful');
  return true;
}

// Admin guard function
function requireAdmin() {
  if (!api.isAuthenticated() || !api.isAdmin()) {
    window.location.href = './index.html';
    return false;
  }
  return true;
}

// Initialize API client globally
window.api = new APIClient();
window.UIUtils = UIUtils;

// Note: Auto-redirect logic removed to prevent infinite loops
// Pages should handle their own authentication checks
