// src/scripts/fileUpload.js
// Manejar el modal de carga de archivos

document.addEventListener('DOMContentLoaded', function() {
    const uploadButton = document.getElementById('file-upload-button');
    
    if (uploadButton) {
      uploadButton.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Desabilitar el botón temporalmente para evitar múltiples clics
        uploadButton.disabled = true;
        
        // Disparar un evento para abrir el modal de carga
        // Usamos el nuevo nombre del evento, pero mantenemos compatibilidad
        const event = new CustomEvent('open-file-upload-modal');
        document.dispatchEvent(event);
        
        // Para compatibilidad, también disparamos el evento anterior
        const legacyEvent = new CustomEvent('open-upload-modal');
        document.dispatchEvent(legacyEvent);
        
        // Volver a habilitar el botón después de un breve retardo
        setTimeout(() => {
          uploadButton.disabled = false;
        }, 300);
      });
    }
    
    // Escuchar un evento para cuando se complete la carga (opcional)
    document.addEventListener('file-upload-complete', function(event) {
      if (event.detail && event.detail.success) {
        // Podríamos hacer algo cuando la carga es exitosa
        // Por ejemplo, actualizar algún contador o mostrar una notificación
        console.log('Archivo cargado con éxito:', event.detail.message);
      }
    });
  });