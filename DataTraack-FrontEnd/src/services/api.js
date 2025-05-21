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
    // Manejar errores de autenticación (401)
    if (error.response && error.response.status === 401) {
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
    
    // Guardar token y datos de usuario
    localStorage.setItem('datatrack_token', response.data.token);
    localStorage.setItem('datatrack_user', JSON.stringify({
      id: response.data.id,
      username: response.data.username,
      userType: response.data.user_type,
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
      return user.userType;
    } catch (error) {
      return null;
    }
  }
};

// Servicios de parámetros
export const parametersService = {
  getParameters: async () => {
    const response = await api.get('/parameters/');
    return response.data;
  },
  
  getParameter: async (id) => {
    const response = await api.get(`/parameters/${id}/`);
    return response.data;
  },
  
  createParameter: async (data) => {
    const response = await api.post('/parameters/', data);
    return response.data;
  },
  
  updateParameter: async (id, data) => {
    const response = await api.put(`/parameters/${id}/`, data);
    return response.data;
  },
  
  deleteParameter: async (id) => {
    const response = await api.delete(`/parameters/${id}/`);
    return response.data;
  },
  
  uploadParametersFile: async (formData) => {
    const response = await api.post('/parameters/upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};

// Servicios de nóminas
export const payrollsService = {
  getPayrolls: async () => {
    const response = await api.get('/payrolls/');
    return response.data;
  },
  
  getPayroll: async (id) => {
    const response = await api.get(`/payrolls/${id}/`);
    return response.data;
  },
  
  createPayroll: async (data) => {
    const response = await api.post('/payrolls/', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  updatePayroll: async (id, data) => {
    const response = await api.put(`/payrolls/${id}/`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  deletePayroll: async (id) => {
    const response = await api.delete(`/payrolls/${id}/`);
    return response.data;
  },
  
  uploadPayrollsFile: async (formData) => {
    const response = await api.post('/payrolls/upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};

// Servicios de franquicias y ubicaciones
export const franchisesService = {
  getFranchises: async () => {
    const response = await api.get('/franchises/');
    return response.data;
  },
  
  getLocations: async (franchiseId = null) => {
    const url = franchiseId ? `/locations/?franchise=${franchiseId}` : '/locations/';
    const response = await api.get(url);
    return response.data;
  }
};

// Servicios de reportes
export const reportsService = {
  getPayrollsReport: async (filters = {}) => {
    const response = await api.get('/reports/payrolls/', { params: filters });
    return response.data;
  },
  
  exportExcel: async (filters = {}) => {
    const response = await api.get('/reports/export/', { 
      params: filters,
      responseType: 'blob'
    });
    
    // Crear URL para descargar
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'reporte_nominas.xlsx');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    return true;
  }
};

// Exportar todo como un objeto API
export default {
  authService,
  parametersService,
  payrollsService,
  franchisesService,
  reportsService
};