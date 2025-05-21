// src/scripts/components/reminderUtils.js
// Utilidades para el widget de recordatorios

// Función para formatear fechas en formato legible
export function formatDate(date) {
    return new Date(date).toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'long'
    });
  }
  
  // Función para calcular días restantes
  export function getDaysRemaining(dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }
  
  // Función para obtener el texto de estado según los días restantes
  export function getStatusText(daysRemaining) {
    if (daysRemaining < 0) {
      return 'Vencido';
    } else if (daysRemaining === 0) {
      return 'Hoy';
    } else if (daysRemaining === 1) {
      return 'Mañana';
    } else if (daysRemaining <= 7) {
      return `En ${daysRemaining} días`;
    } else {
      return `En ${Math.floor(daysRemaining / 7)} semanas`;
    }
  }
  
  // Función para obtener las clases de color según la prioridad y días restantes
  export function getPriorityClasses(priority, daysRemaining) {
    // Base de clases para cada prioridad
    const baseClasses = {
      high: {
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-200 dark:border-red-800',
        text: 'text-red-700 dark:text-red-400',
        circle: 'bg-red-500'
      },
      medium: {
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        border: 'border-yellow-200 dark:border-yellow-800',
        text: 'text-yellow-700 dark:text-yellow-400',
        circle: 'bg-yellow-500'
      },
      low: {
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        border: 'border-blue-200 dark:border-blue-800',
        text: 'text-blue-700 dark:text-blue-400',
        circle: 'bg-blue-500'
      }
    };
    
    // Si está vencido, usar colores de prioridad alta sin importar la prioridad original
    if (daysRemaining < 0) {
      return baseClasses.high;
    }
    
    // Si es dentro de 2 días o menos y es prioridad media, elevar a prioridad alta
    if (daysRemaining <= 2 && priority === 'medium') {
      return baseClasses.high;
    }
    
    return baseClasses[priority] || baseClasses.medium; // Fallback a medium si no existe
  }