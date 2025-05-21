// src/scripts/components/departmentDistribution.js
// Interactividad para la visualización de distribución por departamentos

document.addEventListener('DOMContentLoaded', function() {
    const departmentChart = document.querySelector('.department-distribution');
    if (!departmentChart) return;
    
    // Manejar cambio de pestañas
    const tabButtons = departmentChart.querySelectorAll('.tab-btn');
    const tabPanes = departmentChart.querySelectorAll('.tab-pane');
    
    tabButtons.forEach(function(buttonElement, buttonIndex) {
      buttonElement.addEventListener('click', function() {
        // Actualizar estado de los botones
        tabButtons.forEach(btnElement => {
          btnElement.classList.remove('active');
          btnElement.classList.remove('border-blue-500', 'dark:border-blue-400', 'text-blue-600', 'dark:text-blue-400');
          btnElement.classList.add('border-transparent', 'text-gray-500', 'dark:text-gray-400');
        });
        
        buttonElement.classList.add('active', 'border-blue-500', 'dark:border-blue-400', 'text-blue-600', 'dark:text-blue-400');
        buttonElement.classList.remove('border-transparent', 'text-gray-500', 'dark:text-gray-400');
        
        // Actualizar visibilidad de los paneles
        tabPanes.forEach(paneElement => paneElement.classList.add('hidden'));
        tabPanes[buttonIndex].classList.remove('hidden');
      });
    });
    
    // Crear y manejar tooltips para las barras
    const barWrappers = departmentChart.querySelectorAll('.bar-wrapper');
    
    // Crear elemento para el tooltip
    const tooltip = document.createElement('div');
    tooltip.className = 'dept-tooltip hidden';
    tooltip.style.position = 'absolute';
    tooltip.style.backgroundColor = 'white';
    tooltip.style.color = '#1a202c';
    tooltip.style.padding = '0.5rem 0.75rem';
    tooltip.style.borderRadius = '0.25rem';
    tooltip.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)';
    tooltip.style.fontSize = '0.75rem';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.zIndex = '50';
    tooltip.style.minWidth = '120px';
    tooltip.style.textAlign = 'center';
    
    // Añadir tooltip al documento
    document.body.appendChild(tooltip);
    
    // Añadir eventos a las barras
    barWrappers.forEach(function(wrapperElement) {
      wrapperElement.addEventListener('mouseenter', function(eventObj) {
        const department = wrapperElement.getAttribute('data-department');
        let tooltipContent = `<strong>${department}</strong><br>`;
        
        // Verificar si estamos en la pestaña de costos o empleados
        if (wrapperElement.hasAttribute('data-amount')) {
          const amount = wrapperElement.getAttribute('data-amount');
          const percentage = wrapperElement.getAttribute('data-percentage');
          
          // Formatear el monto como moneda
          const formattedAmount = new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
          }).format(amount);
          
          tooltipContent += `${formattedAmount}<br>${percentage}% del total`;
        } else if (wrapperElement.hasAttribute('data-employees')) {
          const employees = wrapperElement.getAttribute('data-employees');
          const percentage = wrapperElement.getAttribute('data-percentage');
          
          tooltipContent += `${employees} empleados<br>${percentage}% del total`;
        }
        
        // Actualizar y mostrar tooltip
        tooltip.innerHTML = tooltipContent;
        tooltip.classList.remove('hidden');
        
        // Posicionar tooltip
        const wrapperRect = wrapperElement.getBoundingClientRect();
        tooltip.style.left = (wrapperRect.left + (wrapperRect.width / 2) - 60) + 'px';
        tooltip.style.top = (wrapperRect.top - tooltip.offsetHeight - 8) + 'px';
        
        // Detectar si el tooltip se sale de la ventana por arriba
        if (parseFloat(tooltip.style.top) < 0) {
          tooltip.style.top = (wrapperRect.bottom + 8) + 'px';
        }
        
        // Aplicar estilo de modo oscuro si es necesario
        if (document.documentElement.classList.contains('dark')) {
          tooltip.style.backgroundColor = '#1e293b';
          tooltip.style.color = '#f1f5f9';
        }
      });
      
      wrapperElement.addEventListener('mouseleave', function() {
        tooltip.classList.add('hidden');
      });
    });
    
    // Limpiar tooltip al descargar la página
    window.addEventListener('beforeunload', function() {
      if (tooltip && tooltip.parentNode) {
        tooltip.parentNode.removeChild(tooltip);
      }
    });
    
    // Detectar cambios en el modo oscuro/claro para actualizar el tooltip
    const darkModeObserver = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.attributeName === 'class') {
          if (document.documentElement.classList.contains('dark')) {
            tooltip.style.backgroundColor = '#1e293b';
            tooltip.style.color = '#f1f5f9';
          } else {
            tooltip.style.backgroundColor = 'white';
            tooltip.style.color = '#1a202c';
          }
        }
      });
    });
    
    // Observar cambios en la clase del elemento html
    darkModeObserver.observe(document.documentElement, { attributes: true });
  });