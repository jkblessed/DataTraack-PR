// src/scripts/components/employeeChanges.js
// Interactividad para el widget de cambios de empleados

document.addEventListener('DOMContentLoaded', function() {
    const employeeChanges = document.querySelector('.employee-changes');
    if (!employeeChanges) return;
    
    // Manejar cambio de pestañas
    const tabButtons = employeeChanges.querySelectorAll('.tab-btn');
    const tabPanes = employeeChanges.querySelectorAll('.tab-pane');
    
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
    
    // Hacer que los elementos de empleado sean clickeables para mostrar más detalles
    const employeeItems = employeeChanges.querySelectorAll('.employee-item');
    employeeItems.forEach(function(itemElement) {
      itemElement.style.cursor = 'pointer';
      
      itemElement.addEventListener('click', function() {
        // En un entorno real, aquí se mostraría un modal o se navegaría a una página 
        // con detalles del empleado
        const nameElement = itemElement.querySelector('h4');
        const employeeName = nameElement ? nameElement.textContent : 'empleado';
        console.log(`Ver detalles de ${employeeName}`);
        
        // Simulación de abrir un modal con detalles del empleado
        alert(`Aquí se mostraría un modal con detalles de ${employeeName}`);
      });
    });
    
    // Manejar clic en el botón "Ver historial completo"
    const viewAllBtn = employeeChanges.querySelector('.view-all-btn');
    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', function(eventObj) {
        eventObj.preventDefault();
        // En un entorno real, aquí se navegaría a una página con el historial completo
        console.log('Navegar al historial completo de cambios de personal');
        
        // Simulación de navegación
        alert('Aquí se navegaría a la página de historial completo de cambios de personal');
      });
    }
    
    // Añadir tooltips a los avatares para mostrar información adicional
    const avatars = employeeChanges.querySelectorAll('.employee-avatar');
    avatars.forEach(function(avatarElement) {
      const employeeItem = avatarElement.closest('.employee-item');
      if (!employeeItem) return;
  
      const nameElement = employeeItem.querySelector('h4');
      const infoElement = employeeItem.querySelector('p');
      const employeeName = nameElement ? nameElement.textContent : '';
      const employeeInfo = infoElement ? infoElement.textContent : '';
      
      // Configurar tooltip
      avatarElement.setAttribute('title', `${employeeName}\n${employeeInfo}`);
      avatarElement.style.position = 'relative';
      
      // Añadir efecto visual al hover
      avatarElement.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.1)';
        this.style.transition = 'transform 0.2s ease';
      });
      
      avatarElement.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
      });
    });
  });