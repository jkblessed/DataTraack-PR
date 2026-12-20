/**
 * API Client para el DataTrack Frontend
 */

// Importar Axios
import axios from 'axios';

// URL base de la API
const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:8000/api';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token de autenticación
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('datatrack_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
      
      // Obtener companyId para añadirlo a las peticiones si está disponible
      try {
        const userData = localStorage.getItem('datatrack_user');
        if (userData) {
          const user = JSON.parse(userData);
          if (user.companyId) {
            // Si no es una petición de autenticación, agregar companyId
            // a las peticiones para filtrar por empresa
            if (!config.url.includes('/auth/')) {
              // Agregar companyId como parámetro de query
              config.params = {
                ...config.params,
                company_id: user.companyId,
              };
            }
          }
        }
      } catch (error) {
        console.error('Error al obtener datos de empresa:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Manejar errores de autenticación (401) o permisos (403)
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem('datatrack_token');
      localStorage.removeItem('datatrack_user');
      
      // Redirigir al login si no estamos ya en la página de login
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Servicios de autenticación
export const authService = {
  login: async (username, password) => {
    const response = await api.post('/auth/login/', { username, password });
    
    // Guardar token y datos de usuario incluyendo información de empresa
    localStorage.setItem('datatrack_token', response.data.token);
    localStorage.setItem('datatrack_user', JSON.stringify({
      id: response.data.id,
      username: response.data.username,
      role: response.data.user_type,
      companyId: response.data.company_id, // ← Nuevo campo que vendrá del backend
      companyName: response.data.company_name, // ← Nuevo campo que vendrá del backend
    }));
    
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('datatrack_token');
    localStorage.removeItem('datatrack_user');
    window.location.href = '/login';
  },
  
  getCurrentUser: async () => {
    const response = await api.get('/auth/me/');
    return response.data;
  },
  
  isAuthenticated: () => {
    return !!localStorage.getItem('datatrack_token');
  },
  
  getUserRole: () => {
    try {
      const userData = localStorage.getItem('datatrack_user');
      if (!userData) return null;
      
      const user = JSON.parse(userData);
      return user.role;
    } catch (error) {
      return null;
    }
  },
  
  getUserCompany: () => {
    try {
      const userData = localStorage.getItem('datatrack_user');
      if (!userData) return null;
      
      const user = JSON.parse(userData);
      return {
        id: user.companyId,
        name: user.companyName
      };
    } catch (error) {
      return null;
    }
  }
};

// El resto de los servicios permanecen iguales...
// ... parametersService, payrollsService, etc.

// Exportar todo como un objeto API
export default {
  authService,
  //parametersService,
  //payrollsService,
  //franchisesService,
  //reportsService
};