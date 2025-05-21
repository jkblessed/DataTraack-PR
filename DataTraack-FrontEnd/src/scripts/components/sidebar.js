// src/scripts/components/sidebar.js
// Script para manejar la funcionalidad del sidebar

document.addEventListener('DOMContentLoaded', function() {
    const sidebar = document.getElementById('sidebar');
    
    if (!sidebar) return;
    
    // Recuperar estado del sidebar desde localStorage si existe
    const sidebarState = localStorage.getItem('sidebar-state');
    if (sidebarState === 'collapsed') {
      sidebar.classList.add('sidebar-collapsed');
      sidebar.style.width = '64px'; // Ancho colapsado
    }
    
    // Event listener para el toggle del sidebar (debe existir en el layout padre)
    const sidebarToggle = document.getElementById('sidebar-toggle');
    if (sidebarToggle) {
      sidebarToggle.addEventListener('click', function() {
        toggleSidebar();
      });
    }
    
    // Expandir al hacer hover
    sidebar.addEventListener('mouseenter', function() {
      if (sidebar.classList.contains('sidebar-collapsed')) {
        expandSidebar();
      }
    });
    
    // Colapsar al salir con el mouse
    sidebar.addEventListener('mouseleave', function() {
      if (!sidebar.classList.contains('sidebar-collapsed')) {
        collapseSidebar();
      }
    });
    
    // Función para expandir el sidebar
    function expandSidebar() {
      sidebar.classList.remove('sidebar-collapsed');
      sidebar.style.width = '256px'; // Ancho expandido (64px * 4)
      localStorage.setItem('sidebar-state', 'expanded');
    }
    
    // Función para colapsar el sidebar
    function collapseSidebar() {
      sidebar.classList.add('sidebar-collapsed');
      sidebar.style.width = '64px'; // Ancho colapsado
      localStorage.setItem('sidebar-state', 'collapsed');
    }
    
    // Función para alternar el estado del sidebar
    function toggleSidebar() {
      if (sidebar.classList.contains('sidebar-collapsed')) {
        expandSidebar();
      } else {
        collapseSidebar();
      }
    }
  });