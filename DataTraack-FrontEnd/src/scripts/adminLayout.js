// src/scripts/adminLayout.js

// Script para verificar autenticación y manejar tema
document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticación
    const isAuthenticated = localStorage.getItem('datatrack_token');
    if (!isAuthenticated) {
      // Si no está autenticado, redirigir al login
      window.location.href = '/login';
    }
    
    // Manejo del botón de toggle de tema
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeToggleLightIcon = document.getElementById('theme-toggle-light-icon');
    const themeToggleDarkIcon = document.getElementById('theme-toggle-dark-icon');
  
    if (themeToggleBtn && themeToggleLightIcon && themeToggleDarkIcon) {
      // Actualizar iconos basados en el tema actual
      if (document.documentElement.classList.contains('dark')) {
        themeToggleLightIcon.classList.remove('hidden');
        themeToggleDarkIcon.classList.add('hidden');
      } else {
        themeToggleLightIcon.classList.add('hidden');
        themeToggleDarkIcon.classList.remove('hidden');
      }
  
      // Escuchar clics en el botón de toggle de tema
      themeToggleBtn.addEventListener('click', function() {
        // Alternar la clase dark
        document.documentElement.classList.toggle('dark');
        
        // Actualizar localStorage con el nuevo tema
        if (document.documentElement.classList.contains('dark')) {
          localStorage.setItem('theme', 'dark');
          themeToggleLightIcon.classList.remove('hidden');
          themeToggleDarkIcon.classList.add('hidden');
        } else {
          localStorage.setItem('theme', 'light');
          themeToggleLightIcon.classList.add('hidden');
          themeToggleDarkIcon.classList.remove('hidden');
        }
      });
    }
    
    // Otras funcionalidades del layout admin (no relacionadas con el sidebar)
    // ...
});