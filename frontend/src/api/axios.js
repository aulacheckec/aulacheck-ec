import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor global para adjuntar automáticamente el JWT Token en cada petición
api.interceptors.request.use(
  (config) => {
    // Busca el token bajo la clave oficial del proyecto 'aulacheck_token' o 'token' por seguridad
    const token = localStorage.getItem('aulacheck_token') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;