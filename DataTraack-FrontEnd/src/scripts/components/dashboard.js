// src/scripts/dashboard.js
// Interactividad global para la página del dashboard

document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard scripts loaded');
    
    // Controlador para el botón de alternar el modo oscuro (si existe)
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    if (darkModeToggle) {
      darkModeToggle.addEventListener('click', function() {
        document.documentElement.classList.toggle('dark');
        
        // Opcionalmente, guardar la preferencia en localStorage
        const isDarkMode = document.documentElement.classList.contains('dark');
        localStorage.setItem('darkMode', isDarkMode ? 'enabled' : 'disabled');
      });
      
      // Inicializar el modo oscuro según la preferencia guardada
      const savedDarkMode = localStorage.getItem('darkMode');
      if (savedDarkMode === 'enabled') {
        document.documentElement.classList.add('dark');
      } else if (savedDarkMode === 'disabled') {
        document.documentElement.classList.remove('dark');
      }
    }
    
    // Controlador para el botón de alternar la barra lateral (si existe)
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.querySelector('.sidebar');
    if (sidebarToggle && sidebar) {
      sidebarToggle.addEventListener('click', function() {
        sidebar.classList.toggle('collapsed');
        
        // Opcionalmente, guardar la preferencia
        const isCollapsed = sidebar.classList.contains('collapsed');
        localStorage.setItem('sidebarCollapsed', isCollapsed ? 'true' : 'false');
      });
      
      // Inicializar el estado de la barra lateral según la preferencia guardada
      const savedSidebarState = localStorage.getItem('sidebarCollapsed');
      if (savedSidebarState === 'true') {
        sidebar.classList.add('collapsed');
      }
    }
    
    // Controladores para notificaciones globales (si existen)
    const notifications = document.querySelectorAll('.global-notification');
    notifications.forEach(function(notification) {
      const closeBtn = notification.querySelector('.notification-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', function() {
          notification.classList.add('hidden');
        });
      }
    });
    
    // Inicializar cualquier otra funcionalidad global del dashboard
  });