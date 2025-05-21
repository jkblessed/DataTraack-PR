// src/scripts/parameterActions.js
// Manejo de acciones para los parámetros

document.addEventListener('DOMContentLoaded', async function() {
    // Variable para almacenar el ID del parámetro a eliminar
    let parameterIdToDelete = null;
    
    // Importar dinámicamente los servicios para evitar errores en SSR
    let parametersService;
    try {
      const services = await import('../services/api.js');
      parametersService = services.parametersService;
    } catch (error) {
      console.error('Error al importar servicios API:', error);
    }
    
    // Detectar si estamos en desarrollo o producción
    const isDev = window.location.hostname === 'localhost';
    
    // Configurar los botones de eliminar
    const deleteButtons = document.querySelectorAll('.delete-button');
    deleteButtons.forEach(button => {
      button.addEventListener('click', function() {
        parameterIdToDelete = this.getAttribute('data-id');
        const deleteModal = document.getElementById('delete-modal');
        if (deleteModal) {
          deleteModal.classList.remove('hidden');
        }
      });
    });
  
    // Configurar el botón de cancelar eliminación
    const cancelButton = document.getElementById('cancel-delete');
    if (cancelButton) {
      cancelButton.addEventListener('click', function() {
        const deleteModal = document.getElementById('delete-modal');
        if (deleteModal) {
          deleteModal.classList.add('hidden');
        }
        parameterIdToDelete = null;
      });
    }
  
    // Configurar el botón de confirmar eliminación
    const confirmButton = document.getElementById('confirm-delete');
    if (confirmButton) {
      confirmButton.addEventListener('click', async function() {
        // Deshabilitar botón para evitar múltiples clics
        confirmButton.disabled = true;
        confirmButton.textContent = 'Eliminando...';
        
        if (isDev) {
          // En desarrollo, simular una operación exitosa
          console.log('Eliminar parámetro con ID (simulación):', parameterIdToDelete);
          
          setTimeout(function() {
            const deleteModal = document.getElementById('delete-modal');
            if (deleteModal) {
              deleteModal.classList.add('hidden');
            }
            alert('Parámetro eliminado exitosamente');
            
            // Habilitar botón nuevamente
            confirmButton.disabled = false;
            confirmButton.textContent = 'Eliminar';
          }, 800);
        } else {
          // En producción, hacer la llamada a la API real
          try {
            if (!parametersService) {
              throw new Error('Servicio de API no disponible');
            }
            
            // Llamar a la API para eliminar
            await parametersService.deleteParameter(parameterIdToDelete);
            
            // Ocultar modal
            const deleteModal = document.getElementById('delete-modal');
            if (deleteModal) {
              deleteModal.classList.add('hidden');
            }
            
            // Mostrar mensaje de éxito
            alert('Parámetro eliminado exitosamente');
            
            // Recargar la página para reflejar los cambios
            window.location.reload();
          } catch (error) {
            console.error('Error al eliminar parámetro:', error);
            alert('Error al eliminar parámetro. Por favor, inténtelo de nuevo.');
            
            // Habilitar botón nuevamente
            confirmButton.disabled = false;
            confirmButton.textContent = 'Eliminar';
          }
        }
      });
    }
  
    // Configurar los botones de editar
    const editButtons = document.querySelectorAll('.edit-button');
    editButtons.forEach(button => {
      button.addEventListener('click', function() {
        // Obtener datos del botón usando data attributes
        const parameterData = {
          id: this.getAttribute('data-id') || '',
          client: this.getAttribute('data-client') || '',
          franchise: '1', // ID simulado para desarrollo
          location: '1',  // ID simulado para desarrollo
          daysPerWeek: this.getAttribute('data-days') || '',
          hoursPerDay: this.getAttribute('data-hours') || '',
          hourlyRate: this.getAttribute('data-rate') || '',
          paymentFrequency: this.getAttribute('data-frequency') || 'quincenal',
          totalPayment: this.getAttribute('data-payment') || '',
          franchiseName: this.getAttribute('data-franchise') || '',
          locationNumber: this.getAttribute('data-location') || ''
        };
        
        console.log('Abriendo modal con datos:', parameterData);
        
        // Disparar evento para abrir el modal
        const event = new CustomEvent('open-edit-modal', { 
          detail: { 
            parameterId: parameterData.id, 
            parameterData: parameterData 
          } 
        });
        document.dispatchEvent(event);
      });
    });
    
    // Configurar la búsqueda y filtrado (opcional)
    const searchInput = document.getElementById('parameter-search');
    if (searchInput) {
      searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const tableRows = document.querySelectorAll('#parameters-table tbody tr');
        
        tableRows.forEach(row => {
          const client = row.querySelector('td:nth-child(1)').textContent.toLowerCase();
          const franchiseName = row.querySelector('td:nth-child(2)').textContent.toLowerCase();
          const locationNumber = row.querySelector('td:nth-child(3)').textContent.toLowerCase();
          
          // Si algún campo contiene el término de búsqueda, mostrar la fila
          if (client.includes(searchTerm) || 
              franchiseName.includes(searchTerm) || 
              locationNumber.includes(searchTerm)) {
            row.classList.remove('hidden');
          } else {
            row.classList.add('hidden');
          }
        });
      });
    }
  });