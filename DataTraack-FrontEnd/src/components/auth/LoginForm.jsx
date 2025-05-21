// src/components/auth/LoginForm.jsx
import React, { useState } from 'react';
import { authService } from '../../services/api';

export default function LoginForm({ preselectedRole = '' }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      // Determinar si estamos en modo desarrollo local o producción
      const isDev = import.meta.env.DEV || window.location.hostname === 'localhost';
      
      if (isDev) {
        // Credenciales de prueba para desarrollo local
        if (username === 'admin' && password === 'safe') {
          // Simular login como administrador
          localStorage.setItem('datatrack_token', 'fake-jwt-token-for-testing');
          localStorage.setItem('datatrack_user', JSON.stringify({
            id: '1',
            username: 'admin',
            role: 'admin',
            companyId: '1',
            companyName: 'Empresa Demo Admin'
          }));
          
          window.location.href = '/admin/parameters';
        } 
        else if (username === 'empleado' && password === 'safe') {
          // Simular login como empleado
          localStorage.setItem('datatrack_token', 'fake-jwt-token-for-testing');
          localStorage.setItem('datatrack_user', JSON.stringify({
            id: '2',
            username: 'empleado',
            role: 'employee',
            companyId: '1',
            companyName: 'Empresa Demo Empleado'
          }));
          
          window.location.href = '/employee';
        }
        else {
          // Mostrar error si las credenciales no coinciden
          setError('Credenciales incorrectas. Usa "admin/safe" para administrador o "empleado/safe" para empleado');
        }
      } else {
        // Modo producción - usar API real
        const loginData = await authService.login(username, password);
        
        // El backend decide el rol y la empresa - redireccionar según el rol devuelto
        if (loginData.user_type === 'admin') {
          window.location.href = '/admin/parameters';
        } else {
          window.location.href = '/employee';
        }
      }
    } catch (error) {
      console.error('Error de login:', error);
      setError(error.response?.data?.message || 
               'Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      {error && (
        <div className="p-3 text-sm text-white bg-red-500 dark:bg-red-600 rounded-md">
          {error}
        </div>
      )}
      
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Usuario
        </label>
        <input
          id="username"
          name="username"
          type="text"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="block w-full px-3 py-2 mt-1 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          disabled={loading}
        />
      </div>
      
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="block w-full px-3 py-2 mt-1 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          disabled={loading}
        />
      </div>
      
      <div>
        <button
          type="submit"
          className="flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 border border-transparent rounded-md shadow-sm hover:bg-blue-700 dark:hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          disabled={loading}
        >
          {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
        </button>
      </div>
      
      {import.meta.env.DEV && (
        <div className="mt-4 text-xs text-center text-gray-500 dark:text-gray-400">
          <p>Para pruebas:</p>
          <p>Admin: admin / safe</p>
          <p>Empleado: empleado / safe</p>
        </div>
      )}
    </form>
  );
}