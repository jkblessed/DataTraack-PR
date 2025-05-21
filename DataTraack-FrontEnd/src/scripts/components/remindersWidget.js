// src/scripts/components/remindersWidget.js
// Interactividad para el widget de recordatorios

document.addEventListener('DOMContentLoaded', function() {
    const remindersWidget = document.querySelector('.reminders-widget');
    if (!remindersWidget) return;
    
    // Manejar clic en botón de completar recordatorio
    const completeButtons = remindersWidget.querySelectorAll('.reminder-item button');
    completeButtons.forEach(function(buttonElement) {
      buttonElement.addEventListener('click', function(eventObj) {
        const reminderItem = buttonElement.closest('.reminder-item');
        
        // Animación de completado
        reminderItem.style.opacity = '0.5';
        reminderItem.style.textDecoration = 'line-through';
        
        // Evitar propagación del evento para que no llegue a elementos padres
        eventObj.stopPropagation();
        
        // En un entorno real, aquí harías una llamada a la API para marcar como completado
        console.log('Recordatorio marcado como completado');
        
        // Después de un tiempo, ocultar el elemento
        setTimeout(function() {
          reminderItem.style.height = '0';
          reminderItem.style.marginBottom = '0';
          reminderItem.style.padding = '0';
          reminderItem.style.overflow = 'hidden';
          
          setTimeout(function() {
            if (reminderItem.parentNode) {
              reminderItem.parentNode.removeChild(reminderItem);
              
              // Verificar si quedan recordatorios
              const remainingReminders = remindersWidget.querySelectorAll('.reminder-item');
              if (remainingReminders.length === 0) {
                // Mostrar mensaje de que no hay recordatorios
                const emptyMessage = document.createElement('div');
                emptyMessage.className = 'empty-reminders bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 text-center';
                emptyMessage.innerHTML = '<p class="text-gray-600 dark:text-gray-400">No hay recordatorios pendientes.</p>';
                
                const reminderList = remindersWidget.querySelector('.reminder-list');
                if (reminderList) {
                  reminderList.replaceWith(emptyMessage);
                }
              }
            }
          }, 300);
        }, 500);
      });
    });
    
    // Manejar clic en botón de agregar recordatorio
    const addButton = remindersWidget.querySelector('.add-reminder-btn');
    if (addButton) {
      addButton.addEventListener('click', function() {
        // En un entorno real, aquí abrirías un modal o redirigirías a una página para agregar recordatorios
        console.log('Abrir formulario para agregar recordatorio');
        
        // Simular apertura de un modal
        alert('Aquí se abriría un formulario para agregar un nuevo recordatorio');
      });
    }
    
    // Hacer que los elementos de recordatorio sean clickeables para mostrar detalles
    const reminderItems = remindersWidget.querySelectorAll('.reminder-item');
    reminderItems.forEach(function(itemElement) {
      itemElement.addEventListener('click', function(eventObj) {
        // Ignorar si el clic fue en el botón de completar
        if (eventObj.target.closest('button')) return;
        
        // En un entorno real, aquí mostrarías más detalles del recordatorio
        console.log('Mostrar detalles del recordatorio');
      });
      
      // Hacer que el cursor cambie al pasar sobre los recordatorios para indicar que son clickeables
      itemElement.style.cursor = 'pointer';
    });
  });