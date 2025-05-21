// src/scripts/components/departmentUtils.js
// Utilidades para la visualización de distribución por departamentos

// Función para formatear números como moneda
export function formatCurrency(amount) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}