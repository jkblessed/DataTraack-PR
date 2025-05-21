// src/scripts/components/notificationCenter.js
// Interactividad para el centro de notificaciones

document.addEventListener('DOMContentLoaded', function() {
    const notificationCenter = document.querySelector('.notification-center');
    if (!notificationCenter) return;
    
    // Manejar clic en el botón de marcar todo como leído
    const markAllReadBtn = document.getElementById('mark-all-read');
    if (markAllReadBtn) {
      markAllReadBtn.addEventListener('click', function() {
        const unreadItems = notificationCenter.querySelectorAll('.unread-notifications .notification-item');
        
        // Si no hay notificaciones sin leer, no hacer nada
        if (unreadItems.length === 0) return;
        
        // Marcar todas como leídas con animación
        unreadItems.forEach(function(itemElement, itemIndex) {
          // Aplicar la animación con un retraso progresivo para un efecto en cascada
          setTimeout(function() {
            itemElement.classList.remove('bg-white', 'dark:bg-gray-800');
            itemElement.classList.add('bg-gray-50', 'dark:bg-gray-800/50');
            
            // Actualizar estilos de texto
            const titleElement = itemElement.querySelector('.notification-title');
            if (titleElement) {
              titleElement.classList.remove('text-gray-900', 'dark:text-white');
              titleElement.classList.add('text-gray-700', 'dark:text-gray-300');
            }
            
            // Mover la notificación a la sección "Anteriores" después de la animación
            setTimeout(function() {
              // Comprobar si existe la sección de leídas, si no, crearla
              let readSection = notificationCenter.querySelector('.read-notifications');
              if (!readSection) {
                readSection = document.createElement('div');
                readSection.className = 'read-notifications';
                readSection.innerHTML = '<h4 class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Anteriores</h4>';
                notificationCenter.querySelector('.notification-list').appendChild(readSection);
              }
              
              // Mover el elemento
              readSection.appendChild(itemElement);
              
              // Si ya no quedan elementos sin leer, ocultar la sección
              const remainingUnread = notificationCenter.querySelectorAll('.unread-notifications .notification-item');
              if (remainingUnread.length === 0) {
                const unreadSection = notificationCenter.querySelector('.unread-notifications');
                if (unreadSection) {
                  unreadSection.remove();
                }
              }
            }, 300);
          }, itemIndex * 100); // Retraso progresivo
        });
        
        // Actualizar la etiqueta de contador si existe
        const counterElement = notificationCenter.querySelector('.notification-header .rounded-full');
        if (counterElement) {
          counterElement.remove();
        }
        
        // En un entorno real, aquí harías una llamada a la API para actualizar el estado
        console.log('Todas las notificaciones marcadas como leídas');
      });
    }
    
    // Manejar clics en botones de acción específicos
    const actionButtons = notificationCenter.querySelectorAll('.action-button');
    actionButtons.forEach(function(buttonElement) {
      buttonElement.addEventListener('click', function() {
        const action = buttonElement.getAttribute('data-action');
        const notificationId = buttonElement.getAttribute('data-notification-id');
        const notificationItem = notificationCenter.querySelector(`.notification-item[data-id="${notificationId}"]`);
        
        if (!notificationItem) return;
        
        switch (action) {
          case 'mark-read':
            // Marcar como leída
            notificationItem.classList.remove('bg-white', 'dark:bg-gray-800');
            notificationItem.classList.add('bg-gray-50', 'dark:bg-gray-800/50');
            
            // Mover a la sección de leídas
            setTimeout(function() {
              let readSection = notificationCenter.querySelector('.read-notifications');
              if (readSection) {
                readSection.appendChild(notificationItem);
              }
            }, 300);
            
            console.log(`Notificación ${notificationId} marcada como leída`);
            break;
            
          case 'dismiss':
            // Animar salida
            notificationItem.style.opacity = '0';
            notificationItem.style.height = `${notificationItem.offsetHeight}px`;
            notificationItem.style.marginTop = '0';
            notificationItem.style.marginBottom = '0';
            notificationItem.style.paddingTop = '0';
            notificationItem.style.paddingBottom = '0';
            
            // Eliminar después de la animación
            setTimeout(function() {
              notificationItem.style.height = '0';
              
              setTimeout(function() {
                if (notificationItem.parentNode) {
                  notificationItem.parentNode.removeChild(notificationItem);
                  
                  // Verificar si quedan notificaciones
                  const remainingNotifications = notificationCenter.querySelectorAll('.notification-item');
                  if (remainingNotifications.length === 0) {
                    // Mostrar mensaje de que no hay notificaciones
                    const emptyMessage = document.createElement('div');
                    emptyMessage.className = 'empty-notifications p-4 text-center bg-gray-50 dark:bg-gray-800/50 rounded-lg';
                    emptyMessage.innerHTML = '<p class="text-gray-600 dark:text-gray-400">No tienes notificaciones pendientes.</p>';
                    
                    const notificationList = notificationCenter.querySelector('.notification-list');
                    if (notificationList) {
                      notificationList.innerHTML = '';
                      notificationList.appendChild(emptyMessage);
                    }
                  }
                }
              }, 300);
            }, 300);
            
            console.log(`Notificación ${notificationId} descartada`);
            break;
            
          default:
            console.log(`Acción desconocida: ${action}`);
        }
      });
    });
    
    // Manejar clic en el botón de limpiar todo
    const clearAllBtn = notificationCenter.querySelector('.notification-footer button');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', function() {
        const allItems = notificationCenter.querySelectorAll('.notification-item');
        
        // Si no hay notificaciones, no hacer nada
        if (allItems.length === 0) return;
        
        // Confirmar antes de limpiar
        if (confirm('¿Estás seguro de que deseas eliminar todas las notificaciones?')) {
          // Animar salida de todas las notificaciones
          allItems.forEach(function(itemElement, itemIndex) {
            setTimeout(function() {
              itemElement.style.opacity = '0';
              itemElement.style.transform = 'translateX(20px)';
              
              setTimeout(function() {
                if (itemElement.parentNode) {
                  itemElement.parentNode.removeChild(itemElement);
                  
                  // Si es el último elemento, mostrar mensaje de vacío
                  if (itemIndex === allItems.length - 1) {
                    const emptyMessage = document.createElement('div');
                    emptyMessage.className = 'empty-notifications p-4 text-center bg-gray-50 dark:bg-gray-800/50 rounded-lg';
                    emptyMessage.innerHTML = '<p class="text-gray-600 dark:text-gray-400">No tienes notificaciones pendientes.</p>';
                    
                    const notificationList = notificationCenter.querySelector('.notification-list');
                    if (notificationList) {
                      notificationList.innerHTML = '';
                      notificationList.appendChild(emptyMessage);
                    }
                  }
                }
              }, 300);
            }, itemIndex * 50); // Retraso progresivo
          });
          
          console.log('Todas las notificaciones eliminadas');
        }
      });
    }
  });