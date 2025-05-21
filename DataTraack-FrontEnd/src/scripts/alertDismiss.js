// /src/scripts/alertDismiss.js

document.addEventListener('DOMContentLoaded', function() {
    // Encontrar todos los botones de cierre
    var dismissButtons = document.querySelectorAll('.alert-dismiss-button');
    
    // Añadir evento de clic a cada botón
    for (var i = 0; i < dismissButtons.length; i++) {
      dismissButtons[i].addEventListener('click', function(event) {
        // Obtener el elemento alert más cercano
        var button = event.currentTarget;
        var alert = button.closest('[role="alert"]');
        
        // Ocultar el alerta si existe
        if (alert) {
          alert.classList.add('hidden');
        }
      });
    }
  });