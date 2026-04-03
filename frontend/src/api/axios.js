import axios from 'axios';

// Custom Axios instance
const axiosInstance = axios.create({
  baseURL: 'http://127.0.0.1:8000/api', 
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// The Interceptor: Runs automatically before EVERY request
axiosInstance.interceptors.request.use(
  (config) => {
    // Look inside localStorage for the token
    const token = localStorage.getItem('token');
    
    // If one is founded, attach it as a Bearer header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;