// src/scripts/components/reports.js

// Funcionalidad para expandir/colapsar los widgets de clientes
export function initializeClientWidgets() {
    const clientHeaders = document.querySelectorAll('.client-header');
    
    clientHeaders.forEach(header => {
      header.addEventListener('click', () => {
        const clientId = header.getAttribute('data-client-id');
        const detailsElement = header.closest('.client-widget').querySelector('.client-details');
        
        // Toggle the details section
        detailsElement.classList.toggle('hidden');
      });
    });
  }
  
  // Inicializar todas las funcionalidades cuando el DOM esté listo
  document.addEventListener('DOMContentLoaded', () => {
    initializeClientWidgets();
    
    // Aquí puedes agregar más inicializaciones en el futuro
    // Por ejemplo, manejadores para filtros, paginación, etc.
  });