// src/scripts/components/employeeUtils.js
// Utilidades para el componente de cambios de empleados

// Función para formatear fechas
export function formatDate(date) {
    return new Date(date).toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'short'
    });
  }
  
  // Función para obtener días transcurridos desde un evento
  export function getDaysSince(date) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    
    const eventDate = new Date(date);
    eventDate.setHours(0, 0, 0, 0);
    
    const diffTime = Math.abs(now - eventDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }
  
  // Función para obtener texto relativo de días
  export function getRelativeDayText(days) {
    if (days === 0) return 'Hoy';
    if (days === 1) return 'Ayer';
    return `Hace ${days} días`;
  }
  
  // Generador de iniciales para avatar
  export function getInitials(name) {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }
  
  // Función para obtener color de fondo aleatorio pero consistente para avatares
  export function getAvatarColor(name) {
    // Colores para avatares con buen contraste para texto blanco
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-purple-500',
      'bg-red-500',
      'bg-amber-500',
      'bg-cyan-500',
      'bg-indigo-500',
      'bg-rose-500'
    ];
    
    // Usar el nombre para obtener un índice consistente
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Convertir a índice positivo
    hash = Math.abs(hash);
    
    return colors[hash % colors.length];
  }