// src/scripts/components/summaryCardUtils.js

// Función para calcular el porcentaje de cambio entre valores
export function calculateChange(current, previous) {
    if (!previous) return 0;
    return ((current - previous) / previous) * 100;
  }
  
  // Función para formatear números como moneda
  export function formatCurrency(amount) {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
  
  // Función para determinar el color de cambio basado en la tendencia
  export function getTrendColor(direction, isNegativeGood) {
    if (direction === 'up') {
      return isNegativeGood ? 'text-red-500 dark:text-red-400' : 'text-green-500 dark:text-green-400';
    }
    return isNegativeGood ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400';
  }
  
  // Función para obtener el icono de tendencia
  export function getTrendIcon(direction) {
    return direction === 'up' ? '↗️' : '↘️';
  }