// /src/scripts/parametersTable.js

document.addEventListener('DOMContentLoaded', () => {
    // Manejar botones de eliminación
    const deleteButtons = document.querySelectorAll('.delete-button');
    deleteButtons.forEach(button => {
      button.addEventListener('click', async () => {
        const paramId = button.getAttribute('data-param-id');
        
        if (confirm('¿Estás seguro de eliminar este parámetro? Esta acción no se puede deshacer.')) {
          try {
            // Aquí iría la lógica para eliminar el parámetro a través de API
            console.log(`Eliminar parámetro ${paramId}`);
            
            // Recargar la página después de eliminar
            window.location.reload();
          } catch (error) {
            alert('Error al eliminar el parámetro');
            console.error(error);
          }
        }
      });
    });
  
    // Manejar botones de edición para abrir modal
    const editButtons = document.querySelectorAll('.edit-button');
    editButtons.forEach(button => {
      button.addEventListener('click', () => {
        const paramData = {
          id: button.getAttribute('data-param-id'),
          franchise: '1', // ID simulado 
          location: '1',  // ID simulado
          daysPerWeek: button.getAttribute('data-days'),
          hoursPerDay: button.getAttribute('data-hours'),
          hourlyRate: button.getAttribute('data-rate'),
          monthlyPayment: button.getAttribute('data-payment'),
          franchiseText: button.getAttribute('data-franchise'),
          locationText: button.getAttribute('data-location')
        };
        
        // Disparar evento para abrir el modal de edición
        const event = new CustomEvent('open-edit-modal', { 
          detail: { 
            parameterId: paramData.id, 
            parameterData: paramData 
          } 
        });
        document.dispatchEvent(event);
      });
    });
  });