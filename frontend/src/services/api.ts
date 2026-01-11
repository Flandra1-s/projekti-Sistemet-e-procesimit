import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  timeout: 30000, // Increased to 30 seconds for order details with many items
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Add JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If 401 Unauthorized, clear token and redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      // Redirect will be handled by ProtectedRoute
    }
    
    // Suppress 404 errors for payment endpoint (no GET endpoint exists, payment data comes with order)
    const url = error.config?.url || '';
    if (error.response?.status === 404 && url.includes('/payment')) {
      // Silently ignore - payment data is included in order object
      // Don't log to console to reduce noise
      return Promise.reject(error);
    }
    
    // Handle connection refused errors specifically
    if (error.code === 'ECONNREFUSED' || error.message?.includes('ERR_CONNECTION_REFUSED')) {
      if (import.meta.env.DEV) {
        console.error('❌ Backend connection refused:', {
          url: error.config?.url,
          baseURL: error.config?.baseURL,
          message: 'Backend server is not running. Please start the FastAPI server on port 8000.',
        });
      }
      // Return a more descriptive error
      return Promise.reject(
        new Error('Backend server is not running. Please ensure FastAPI is running on http://localhost:8000')
      );
    }
    
    // Log errors in development only
    if (import.meta.env.DEV) {
      console.error('API Error:', {
        url: error.config?.url,
        method: error.config?.method?.toUpperCase(),
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
      });
    }
    return Promise.reject(error);
  }
);

export default api;

