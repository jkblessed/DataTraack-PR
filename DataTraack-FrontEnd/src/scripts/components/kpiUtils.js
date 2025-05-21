// src/scripts/components/kpiUtils.js
// Utilidades para los indicadores clave de desempeño (KPIs)

// Función para formatear valores según su tipo
export function formatValue(value, format) {
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('es-MX', {
          style: 'currency',
          currency: 'MXN',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(value);
      
      case 'percentage':
        return value.toFixed(1) + '%';
        
      case 'number':
        return value.toLocaleString('es-MX');
        
      case 'decimal':
        return value.toFixed(2);
        
      default:
        return value;
    }
  }
  
  // Función para determinar si una tendencia es positiva para el negocio
  export function isTrendPositive(name, trend) {
    // Para algunos KPIs, una tendencia descendente es positiva
    const negativeMetrics = [
      'Rotación de Personal', 
      'Tiempo de Procesamiento', 
      'Errores de Nómina',
      'Costo por Contratación'
    ];
    
    if (negativeMetrics.includes(name)) {
      return trend === 'down';
    }
    
    return trend === 'up';
  }
  
  // Función para obtener las clases de color según la tendencia
  export function getTrendClasses(name, trend) {
    const isPositive = isTrendPositive(name, trend);
    
    return isPositive 
      ? 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30' 
      : 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
  }
  
  // Función para obtener el icono de tendencia
  export function getTrendIcon(trend) {
    return trend === 'up' 
      ? '<svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clip-rule="evenodd"></path></svg>' 
      : '<svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M14.707 12.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l2.293-2.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg>';
  }