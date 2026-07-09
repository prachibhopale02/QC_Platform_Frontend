import axios from 'axios';

export const API_BASE_URL = 'https://qc-platform-backend.onrender.com//api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT Token from local storage
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authService = {
  register: async (name, email, password) => {
    const response = await apiClient.post('/auth/register', { name, email, password });
    return response.data;
  },
  login: async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },
  resetPassword: async (token, password) => {
    const response = await apiClient.post('/auth/reset-password', { token, password });
    return response.data;
  },
  updateProfile: async (name, email) => {
    const response = await apiClient.put('/auth/profile', { name, email });
    return response.data;
  },
  changePassword: async (currentPassword, newPassword) => {
    const response = await apiClient.put('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },
};

export const dashboardService = {
  getDashboardData: async () => {
    const response = await apiClient.get('/dashboard');
    return response.data;
  },
};

export const scanService = {
  createScan: async (formData) => {
    // If we have a file, we send as multipart form-data
    const isMultipart = formData instanceof FormData;
    const response = await apiClient.post('/scan', formData, {
      headers: {
        'Content-Type': isMultipart ? 'multipart/form-data' : 'application/json',
      },
    });
    return response.data;
  },
  getScanDetails: async (id) => {
    const response = await apiClient.get(`/scan/${id}`);
    return response.data;
  },
  getScanHistory: async () => {
    const response = await apiClient.get('/history');
    return response.data;
  },
  stopActiveScan: async (id) => {
    const response = await apiClient.post(`/scan/${id}/stop`);
    return response.data;
  },
};

export const reportService = {
  getReportData: async (id) => {
    const response = await apiClient.get(`/report/${id}`);
    return response.data;
  },
  downloadPDFUrl: (id) => `${API_BASE_URL}/report/pdf/${id}?token=${localStorage.getItem('token')}`,
  downloadExcelUrl: (id) => `${API_BASE_URL}/report/excel/${id}?token=${localStorage.getItem('token')}`,
  downloadCSVUrl: (id) => `${API_BASE_URL}/report/csv/${id}?token=${localStorage.getItem('token')}`,
};
