// src/services/auth.js
/**
 * Servicio de autorización para gestionar permisos basados en roles y empresa
 */

// Importar el servicio de autenticación
import { authService } from './api';

// Definición de permisos por rol
const rolePermissions = {
  admin: [
    'view_dashboard',
    'manage_parameters',
    'manage_payrolls',
    'view_reports',
    'export_reports',
    'manage_settings'
  ],
  employee: [
    'view_own_payrolls',
    'submit_payrolls',
    'view_own_reports'
  ]
};

// Servicio de autorización
export const AuthorizationService = {
  /**
   * Verifica si el usuario actual tiene un permiso específico
   * @param {string} permission - Permiso a verificar
   * @returns {boolean} - True si tiene permiso, false en caso contrario
   */
  hasPermission: (permission) => {
    const role = authService.getUserRole();
    if (!role) return false;
    
    return rolePermissions[role]?.includes(permission) || false;
  },
  
  /**
   * Verifica si el usuario tiene acceso a una ruta específica
   * @param {string} route - Ruta a verificar
   * @returns {boolean} - True si tiene acceso, false en caso contrario
   */
  canAccessRoute: (route) => {
    const role = authService.getUserRole();
    
    // Si no hay rol, no hay acceso
    if (!role) return false;
    
    // Rutas de administrador
    if (route.startsWith('/admin')) {
      return role === 'admin';
    }
    
    // Rutas de empleado
    if (route.startsWith('/employee')) {
      return ['admin', 'employee'].includes(role);
    }
    
    // Rutas públicas
    return true;
  },
  
  /**
   * Redirige al usuario a la página apropiada basada en su rol
   * @returns {void}
   */
  redirectToAppropriateRoute: () => {
    const role = authService.getUserRole();
    
    if (role === 'admin') {
      window.location.href = '/admin/dashboard';
    } else if (role === 'employee') {
      window.location.href = '/employee';
    } else {
      window.location.href = '/login';
    }
  },
  
  /**
   * Verifica si el usuario actual pertenece a una empresa específica
   * @param {string} companyId - ID de la empresa a verificar
   * @returns {boolean} - True si pertenece a la empresa, false en caso contrario
   */
  isUserFromCompany: (companyId) => {
    const company = authService.getUserCompany();
    return company?.id === companyId;
  }
};