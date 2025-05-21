// src/scripts/components/alertsPanel.js
// Interactividad para el panel de alertas

document.addEventListener('DOMContentLoaded', function() {
    const alertsPanel = document.querySelector('.alerts-panel');
    if (!alertsPanel) return;
    
    // Botón para marcar todas como leídas
    const markAllReadBtn = alertsPanel.querySelector('.alerts-actions button:nth-child(2)');
    if (markAllReadBtn) {
      markAllReadBtn.addEventListener('click', function() {
        const alertItems = alertsPanel.querySelectorAll('.alert-item');
        alertItems.forEach(function(alertElement) {
          alertElement.style.opacity = '0.6';
        });
        
        // En un entorno real, aquí harías una llamada a la API para marcar como leídas
        console.log('Todas las alertas marcadas como leídas');
        
        // Después de un tiempo, mostrar un mensaje de éxito
        setTimeout(function() {
          const successAlert = document.createElement('div');
          successAlert.className = 'alert-success-notification';
          successAlert.textContent = 'Todas las alertas han sido marcadas como leídas';
          successAlert.style.position = 'fixed';
          successAlert.style.bottom = '1rem';
          successAlert.style.right = '1rem';
          successAlert.style.backgroundColor = '#48bb78';
          successAlert.style.color = 'white';
          successAlert.style.padding = '0.75rem 1rem';
          successAlert.style.borderRadius = '0.375rem';
          successAlert.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)';
          successAlert.style.zIndex = '50';
          
          document.body.appendChild(successAlert);
          
          // Eliminar la notificación después de 3 segundos
          setTimeout(function() {
            if (successAlert.parentNode) {
              document.body.removeChild(successAlert);
            }
          }, 3000);
        }, 500);
      });
    }
    
    // Botón para ver todas las alertas
    const viewAllBtn = alertsPanel.querySelector('.alerts-actions button:first-child');
    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', function() {
        // En un entorno real, aquí redirigirías a una página de alertas
        console.log('Navegando a la página de todas las alertas');
      });
    }
  });