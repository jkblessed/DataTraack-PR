// src/scripts/components/kpiMetrics.js
// Interactividad para los indicadores clave de desempeño (KPIs)

document.addEventListener('DOMContentLoaded', function() {
    const kpiCards = document.querySelectorAll('.kpi-card');
    if (!kpiCards.length) return;
    
    // Animar la aparición de las barras de progreso
    setTimeout(function() {
      const progressBars = document.querySelectorAll('.progress-bar');
      progressBars.forEach(function(barElement) {
        // Obtener el ancho original almacenado en el estilo
        const targetWidth = barElement.style.width;
        
        // Establecer temporalmente el ancho a 0
        barElement.style.width = '0';
        
        // Forzar un reflow
        barElement.offsetWidth;
        
        // Restaurar el ancho original para activar la transición
        barElement.style.width = targetWidth;
      });
    }, 300);
    
    // Añadir interactividad a las tarjetas de KPI
    kpiCards.forEach(function(cardElement) {
      // Añadir efecto de hover
      cardElement.addEventListener('mouseenter', function() {
        this.classList.add('shadow-md');
      });
      
      cardElement.addEventListener('mouseleave', function() {
        this.classList.remove('shadow-md');
      });
      
      // Efecto de clic para posible expansión futura
      cardElement.addEventListener('click', function() {
        // Aquí se podría implementar la funcionalidad para mostrar detalles adicionales
        // o navegar a una vista detallada del KPI
        const titleElement = this.querySelector('h3');
        if (titleElement) {
          console.log('KPI card clicked:', titleElement.textContent);
        }
      });
    });
    
    // Implementar tooltips para proporcionar más contexto sobre cada KPI
    const metricNames = document.querySelectorAll('.kpi-card h3');
    metricNames.forEach(function(nameElement) {
      nameElement.style.cursor = 'help';
      nameElement.setAttribute('title', 'Haz clic para ver más detalles sobre este indicador');
    });
  });