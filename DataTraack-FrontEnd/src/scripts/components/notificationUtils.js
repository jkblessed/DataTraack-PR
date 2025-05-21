// src/scripts/components/notificationUtils.js
// Utilidades para el centro de notificaciones

// Función para formatear fechas en formato relativo
export function formatRelativeTime(date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) {
    return 'hace un momento';
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `hace ${diffInMinutes} ${diffInMinutes === 1 ? 'minuto' : 'minutos'}`;
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `hace ${diffInHours} ${diffInHours === 1 ? 'hora' : 'horas'}`;
  }
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `hace ${diffInDays} ${diffInDays === 1 ? 'día' : 'días'}`;
  }
  
  // Para notificaciones más antiguas, mostrar la fecha completa
  return date.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

// Obtener los iconos según el tipo de notificación
export function getNotificationIcon(type) {
  const baseClasses = 'w-5 h-5';
  
  switch (type) {
    case 'info':
      return `<svg xmlns="http://www.w3.org/2000/svg" class="${baseClasses} text-blue-500 dark:text-blue-400" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
      </svg>`;
      
    case 'warning':
      return `<svg xmlns="http://www.w3.org/2000/svg" class="${baseClasses} text-yellow-500 dark:text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
      </svg>`;
      
    case 'success':
      return `<svg xmlns="http://www.w3.org/2000/svg" class="${baseClasses} text-green-500 dark:text-green-400" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
      </svg>`;
      
    case 'error':
      return `<svg xmlns="http://www.w3.org/2000/svg" class="${baseClasses} text-red-500 dark:text-red-400" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
      </svg>`;
      
    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" class="${baseClasses} text-gray-500 dark:text-gray-400" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
      </svg>`;
  }
}

// Obtener las clases de estilo según el tipo de notificación
export function getNotificationClasses(type, read = false) {
  let baseClasses = read 
    ? 'bg-gray-50 dark:bg-gray-800/50' 
    : 'bg-white dark:bg-gray-800';
  
  const accentClasses = {
    info: 'border-l-4 border-blue-500 dark:border-blue-600',
    warning: 'border-l-4 border-yellow-500 dark:border-yellow-600',
    success: 'border-l-4 border-green-500 dark:border-green-600',
    error: 'border-l-4 border-red-500 dark:border-red-600'
  };
  
  return `${baseClasses} ${accentClasses[type] || ''}`;
}