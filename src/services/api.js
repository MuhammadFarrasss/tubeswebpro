// API service layer - semua fetch via axios sesuai spesifikasi
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
});

const AUTH_STORE_KEY = 'sagara_auth';

apiClient.interceptors.request.use((request) => {
  const session = authService.getSession();
  if (session?.accessToken) {
    request.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return request;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(new Error(error.response?.data?.message || error.message))
);

export const authService = {
  login: async (role, username, key) => {
    const { data: session } = await apiClient.post('/auth/login', {
      role,
      username,
      key,
    });
    localStorage.setItem(AUTH_STORE_KEY, JSON.stringify(session));
    return session;
  },
  logout: () => {
    localStorage.removeItem(AUTH_STORE_KEY);
  },
  getSession: () => {
    try {
      const data = localStorage.getItem(AUTH_STORE_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
};

export const dashboardService = {
  getOverview: () => apiClient.get('/dashboard'),
};

export const kendaraanService = {
  getAll: (params = {}) => apiClient.get('/kendaraans', { params }),
  create: (payload) => apiClient.post('/kendaraans', payload),
  update: (id, payload) => apiClient.put(`/kendaraans/${id}`, payload),
  remove: (id) => apiClient.delete(`/kendaraans/${id}`),
};

export const userService = {
  getAll: (params = {}) => apiClient.get('/users', { params }),
  create: (payload) => apiClient.post('/users', payload),
  update: (id, payload) => apiClient.put(`/users/${id}`, payload),
  remove: (id) => apiClient.delete(`/users/${id}`),
};

export const kerusakanService = {
  getAll: (params = {}) => apiClient.get('/kerusakan', { params }),
  getByDriver: () => apiClient.get('/kerusakan'),
  create: (payload) => apiClient.post('/kerusakan', payload),
  approve: (id, mekanikId) => apiClient.patch(`/kerusakan/${id}/approve`, { mekanik_id: mekanikId }),
  cancel: (id) => apiClient.patch(`/kerusakan/${id}/cancel`),
  complete: (id, mekanikId) => apiClient.patch(`/kerusakan/${id}/complete`, null, {
    params: { mekanik_id: mekanikId },
  }),
};

export const bensinService = {
  getAll: (params) => apiClient.get('/bensin', { params }),
  create: (payload) => apiClient.post('/bensin', payload),
  reimburse: (id, buktiReimburse) => apiClient.patch(`/bensin/${id}/reimburse`, { bukti_reimburse: buktiReimburse }),
  cancel: (id, driverId) => apiClient.patch(`/bensin/${id}/cancel`, null, {
    params: { driver_id: driverId },
  }),
};

export const towingService = {
  getAll: (params) => apiClient.get('/towing', { params }),
  create: (payload) => apiClient.post('/towing', payload),
  updateStatus: (id, status) => apiClient.patch(`/towing/${id}/status`, { status }),
  cancel: (id, driverId) => apiClient.patch(`/towing/${id}/cancel`, null, {
    params: { driver_id: driverId },
  }),
};

export const billService = {
  getAll: (params) => apiClient.get('/bills', { params }),
  create: (payload) => apiClient.post('/bills', payload),
};

export const aiService = {
  getRepairAdvice: (description) => apiClient.post('/ai/repair-advice', { description }),
};

// External API call example (JSONPlaceholder) - sesuai spesifikasi "Public API"
export const externalApiService = {
  getWeather: async () => {
    try {
      const res = await axios.get('https://jsonplaceholder.typicode.com/posts/1');
      return res.data;
    } catch (err) {
      console.error('External API error:', err);
      throw err;
    }
  },
};

// [Commit 2/15] Parameter konfigurasi default delay simulasi HTTP request
export const DEFAULT_MOCK_DELAY_MS = 600;

// [Commit 3/15] Helper wrapper penanganan error koneksi API service
export const handleServiceError = (err) => err?.response?.data?.message || err?.message || 'Gagal memproses permintaan';

// [Commit 4/15] Endpoint publik JSONPlaceholder untuk integrasi external API
export const EXTERNAL_PUBLIC_API_URL = 'https://jsonplaceholder.typicode.com/posts';
