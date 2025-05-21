import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

/**
 * Componente para mostrar la lista de nóminas del empleado
 * Incluye funcionalidades para filtrar, buscar y paginar las nóminas
 */
function PayrollList() {
  // Estados para almacenar y gestionar los datos
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Estados para filtros, búsqueda y paginación
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Efecto para cargar las nóminas (simulación de API)
  useEffect(() => {
    const fetchPayrolls = async () => {
      try {
        setLoading(true);
        
        // Simular un retraso de carga de red
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Datos de ejemplo - en una aplicación real, esto vendría de una API
        const mockPayrolls = [
          {
            id: '1',
            franchiseName: 'Franquicia ABC',
            franchiseCode: 'ABC',
            locationNumber: '001',
            locationName: 'Ubicación Principal',
            period: 'weekly',
            periodLabel: 'Semanal',
            startDate: '2024-04-15',
            endDate: '2024-04-21',
            hoursWorked: 40,
            status: 'approved',
            createdAt: '2024-04-22T10:30:00',
            updatedAt: '2024-04-23T14:15:00',
            amount: 620.00,
            hasAttachments: true,
            comments: 'Procesado correctamente'
          },
          {
            id: '2',
            franchiseName: 'Franquicia ABC',
            franchiseCode: 'ABC',
            locationNumber: '001',
            locationName: 'Ubicación Principal',
            period: 'weekly',
            periodLabel: 'Semanal',
            startDate: '2024-04-08',
            endDate: '2024-04-14',
            hoursWorked: 38,
            status: 'approved',
            createdAt: '2024-04-15T09:45:00',
            updatedAt: '2024-04-16T11:20:00',
            amount: 589.00,
            hasAttachments: true,
            comments: 'Procesado correctamente'
          },
          {
            id: '3',
            franchiseName: 'Franquicia XYZ',
            franchiseCode: 'XYZ',
            locationNumber: '002',
            locationName: 'Centro Norte',
            period: 'weekly',
            periodLabel: 'Semanal',
            startDate: '2024-04-22',
            endDate: '2024-04-28',
            hoursWorked: 42,
            status: 'pending',
            createdAt: '2024-04-29T08:15:00',
            updatedAt: null,
            amount: 651.00,
            hasAttachments: true,
            comments: 'En revisión por supervisor'
          },
          {
            id: '4',
            franchiseName: 'Franquicia 123',
            franchiseCode: '123',
            locationNumber: '001',
            locationName: 'Sede Central',
            period: 'biweekly',
            periodLabel: 'Quincenal',
            startDate: '2024-04-01',
            endDate: '2024-04-15',
            hoursWorked: 75,
            status: 'approved',
            createdAt: '2024-04-16T14:30:00',
            updatedAt: '2024-04-17T09:10:00',
            amount: 1162.50,
            hasAttachments: true,
            comments: 'Procesado correctamente'
          },
          {
            id: '5',
            franchiseName: 'Franquicia XYZ',
            franchiseCode: 'XYZ',
            locationNumber: '001',
            locationName: 'Centro Sur',
            period: 'weekly',
            periodLabel: 'Semanal',
            startDate: '2024-04-01',
            endDate: '2024-04-07',
            hoursWorked: 40,
            status: 'rejected',
            createdAt: '2024-04-08T11:45:00',
            updatedAt: '2024-04-09T10:20:00',
            amount: 620.00,
            hasAttachments: false,
            comments: 'Documentación incompleta. Por favor, proporciona comprobantes de horas trabajadas.'
          },
          {
            id: '6',
            franchiseName: 'Franquicia ABC',
            franchiseCode: 'ABC',
            locationNumber: '002',
            locationName: 'Ubicación Secundaria',
            period: 'monthly',
            periodLabel: 'Mensual',
            startDate: '2024-03-01',
            endDate: '2024-03-31',
            hoursWorked: 160,
            status: 'approved',
            createdAt: '2024-04-01T09:30:00',
            updatedAt: '2024-04-03T14:15:00',
            amount: 2480.00,
            hasAttachments: true,
            comments: 'Procesado correctamente'
          },
          {
            id: '7',
            franchiseName: 'Franquicia 123',
            franchiseCode: '123',
            locationNumber: '002',
            locationName: 'Sucursal Este',
            period: 'weekly',
            periodLabel: 'Semanal',
            startDate: '2024-05-01',
            endDate: '2024-05-07',
            hoursWorked: 35,
            status: 'processing',
            createdAt: '2024-05-08T10:15:00',
            updatedAt: null,
            amount: 542.50,
            hasAttachments: true,
            comments: 'En procesamiento por contabilidad'
          }
        ];
        
        setPayrolls(mockPayrolls);
      } catch (err) {
        console.error('Error al cargar nóminas:', err);
        setError('Ocurrió un error al cargar tus nóminas. Por favor, intenta nuevamente.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchPayrolls();
  }, []);
  
  // Función para formatear fecha
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };
  
  // Función para obtener clase CSS según estado de la nómina
  const getStatusClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      case 'processing':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };
  
  // Función para obtener texto de estado
  const getStatusText = (status) => {
    switch (status) {
      case 'approved':
        return 'Aprobada';
      case 'pending':
        return 'Pendiente';
      case 'rejected':
        return 'Rechazada';
      case 'processing':
        return 'En procesamiento';
      default:
        return 'Desconocido';
    }
  };
  
  // Función para formatear monto a moneda
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount);
  };
  
  // Función para formatear período
  const formatPeriod = (period, startDate, endDate) => {
    return `${formatDate(startDate)} al ${formatDate(endDate)}`;
  };
  
  // Aplicar filtros y búsqueda a las nóminas
  const filteredPayrolls = payrolls.filter(payroll => {
    // Filtro por estado
    if (statusFilter !== 'all' && payroll.status !== statusFilter) {
      return false;
    }
    
    // Filtro por fecha
    const now = new Date();
    const payrollDate = new Date(payroll.startDate);
    const monthsAgo = (now.getFullYear() - payrollDate.getFullYear()) * 12 + 
                      now.getMonth() - payrollDate.getMonth();
    
    if (dateFilter === 'last30days' && (now - payrollDate) > 30 * 24 * 60 * 60 * 1000) {
      return false;
    } else if (dateFilter === 'last3months' && monthsAgo > 3) {
      return false;
    } else if (dateFilter === 'last6months' && monthsAgo > 6) {
      return false;
    }
    
    // Filtro por término de búsqueda
    const searchLower = searchTerm.toLowerCase();
    return (
      payroll.franchiseName.toLowerCase().includes(searchLower) ||
      payroll.franchiseCode.toLowerCase().includes(searchLower) ||
      payroll.locationName.toLowerCase().includes(searchLower) ||
      payroll.locationNumber.toLowerCase().includes(searchLower) ||
      formatDate(payroll.startDate).toLowerCase().includes(searchLower)
    );
  });
  
  // Ordenar por columna seleccionada
  const sortedPayrolls = [...filteredPayrolls].sort((a, b) => {
    let valueA, valueB;
    
    if (sortBy === 'date') {
      valueA = new Date(a.startDate);
      valueB = new Date(b.startDate);
    } else if (sortBy === 'franchise') {
      valueA = a.franchiseName;
      valueB = b.franchiseName;
    } else if (sortBy === 'location') {
      valueA = a.locationName;
      valueB = b.locationName;
    } else if (sortBy === 'hours') {
      valueA = a.hoursWorked;
      valueB = b.hoursWorked;
    } else if (sortBy === 'amount') {
      valueA = a.amount;
      valueB = b.amount;
    } else if (sortBy === 'status') {
      valueA = a.status;
      valueB = b.status;
    } else {
      valueA = new Date(a.createdAt);
      valueB = new Date(b.createdAt);
    }
    
    // Aplicar dirección de ordenamiento
    const direction = sortDirection === 'asc' ? 1 : -1;
    
    if (valueA < valueB) return -1 * direction;
    if (valueA > valueB) return 1 * direction;
    return 0;
  });
  
  // Paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedPayrolls.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedPayrolls.length / itemsPerPage);
  
  // Función para cambiar página
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    // Scroll al inicio de la tabla
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  // Función para cambiar ordenamiento
  const toggleSort = (column) => {
    if (sortBy === column) {
      // Si ya estamos ordenando por esta columna, alternar dirección
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Si es una nueva columna, establecerla y ordenar descendente por defecto
      setSortBy(column);
      setSortDirection('desc');
    }
  };
  
  // Renderizar estado de carga
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
        <span className="ml-3 text-gray-600 dark:text-gray-300">Cargando nóminas...</span>
      </div>
    );
  }
  
  // Renderizar error
  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 p-4 m-4 rounded-md border border-red-200 dark:border-red-800">
        <div className="flex">
          <svg className="h-5 w-5 text-red-400 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <p className="text-red-700 dark:text-red-300">{error}</p>
        </div>
        <div className="mt-4 flex justify-center">
          <button 
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }
  
  // Renderizar mensaje si no hay nóminas
  if (payrolls.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No hay nóminas registradas</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Aún no has creado ninguna nómina. Comienza registrando una nueva nómina.
        </p>
        <div className="mt-6">
          <a href="/employee/payrolls/ManualPayroll" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <svg className="mr-2 -ml-1 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Crear nómina
          </a>
        </div>
      </div>
    );
  }
  
  // Renderizar mensaje si no hay resultados para los filtros
  if (filteredPayrolls.length === 0) {
    return (
      <div>
        {/* Filtros */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="status-filter" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Estado</label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              >
                <option value="all">Todos</option>
                <option value="pending">Pendientes</option>
                <option value="approved">Aprobadas</option>
                <option value="rejected">Rechazadas</option>
                <option value="processing">En procesamiento</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="date-filter" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Período</label>
              <select
                id="date-filter"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              >
                <option value="all">Todo el tiempo</option>
                <option value="last30days">Últimos 30 días</option>
                <option value="last3months">Últimos 3 meses</option>
                <option value="last6months">Últimos 6 meses</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="search" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Buscar</label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
                <input
                  type="text"
                  id="search"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                  placeholder="Buscar por franquicia, ubicación..."
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <svg className="h-4 w-4 text-gray-400 hover:text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Mensaje de no resultados */}
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No se encontraron resultados</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            No hay nóminas que coincidan con los filtros seleccionados.
          </p>
          <div className="mt-6">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setDateFilter('all');
              }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  // Renderizar lista de nóminas
  return (
    <div>
      {/* Filtros */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="status-filter" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Estado</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
            >
              <option value="all">Todos</option>
              <option value="pending">Pendientes</option>
              <option value="approved">Aprobadas</option>
              <option value="rejected">Rechazadas</option>
              <option value="processing">En procesamiento</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="date-filter" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Período</label>
            <select
              id="date-filter"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
            >
              <option value="all">Todo el tiempo</option>
              <option value="last30days">Últimos 30 días</option>
              <option value="last3months">Últimos 3 meses</option>
              <option value="last6months">Últimos 6 meses</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="search" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Buscar</label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                placeholder="Buscar por franquicia, ubicación..."
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg className="h-4 w-4 text-gray-400 hover:text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Tabla de nóminas */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => toggleSort('date')}
              >
                <div className="flex items-center">
                  <span>Período</span>
                  {sortBy === 'date' && (
                    <svg className="ml-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      {sortDirection === 'asc' ? (
                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                      ) : (
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      )}
                    </svg>
                  )}
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => toggleSort('franchise')}
              >
                <div className="flex items-center">
                  <span>Franquicia</span>
                  {sortBy === 'franchise' && (
                    <svg className="ml-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      {sortDirection === 'asc' ? (
                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                      ) : (
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      )}
                    </svg>
                  )}
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => toggleSort('location')}
              >
                <div className="flex items-center">
                  <span>Ubicación</span>
                  {sortBy === 'location' && (
                    <svg className="ml-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      {sortDirection === 'asc' ? (
                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                      ) : (
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      )}
                    </svg>
                  )}
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => toggleSort('hours')}
              >
                <div className="flex items-center">
                  <span>Horas</span>
                  {sortBy === 'hours' && (
                    <svg className="ml-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      {sortDirection === 'asc' ? (
                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                      ) : (
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      )}
                    </svg>
                  )}
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => toggleSort('amount')}
              >
                <div className="flex items-center">
                  <span>Monto</span>
                  {sortBy === 'amount' && (
                    <svg className="ml-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      {sortDirection === 'asc' ? (
                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                      ) : (
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      )}
                    </svg>
                  )}
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => toggleSort('status')}
              >
                <div className="flex items-center">
                  <span>Estado</span>
                  {sortBy === 'status' && (
                    <svg className="ml-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      {sortDirection === 'asc' ? (
                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                      ) : (
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      )}
                    </svg>
                  )}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {currentItems.map((payroll) => (
              <tr key={payroll.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 dark:text-white">{payroll.periodLabel}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {formatPeriod(payroll.period, payroll.startDate, payroll.endDate)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 dark:text-white">{payroll.franchiseName}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Código: {payroll.franchiseCode}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 dark:text-white">{payroll.locationName}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    #{payroll.locationNumber}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {payroll.hoursWorked} hrs
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {formatCurrency(payroll.amount)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(payroll.status)}`}>
                    {getStatusText(payroll.status)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <a 
                    href={`/employee/payrolls/view/${payroll.id}`} 
                    className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-3"
                  >
                    Ver
                  </a>
                  {payroll.status === 'rejected' && (
                    <a 
                      href={`/employee/payrolls/edit/${payroll.id}`} 
                      className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                    >
                      Corregir
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Paginación */}
      {totalPages > 1 && (
        <div className="bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Mostrando <span className="font-medium">{indexOfFirstItem + 1}</span> a <span className="font-medium">{Math.min(indexOfLastItem, filteredPayrolls.length)}</span> de <span className="font-medium">{filteredPayrolls.length}</span> resultados
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium ${
                    currentPage === 1 
                      ? 'text-gray-300 dark:text-gray-500 cursor-not-allowed' 
                      : 'text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
                  }`}
                >
                  <span className="sr-only">Anterior</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                
                {/* Mostrar números de página */}
                {[...Array(totalPages)].map((_, i) => {
                  // Mostrar primero, último, actual y números cercanos al actual
                  if (
                    i === 0 || 
                    i === totalPages - 1 || 
                    (i >= currentPage - 2 && i <= currentPage + 2)
                  ) {
                    return (
                      <button
                        key={i}
                        onClick={() => paginate(i + 1)}
                        className={`relative inline-flex items-center px-4 py-2 border ${
                          currentPage === i + 1
                            ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 dark:border-blue-400 text-blue-600 dark:text-blue-300'
                            : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600'
                        } text-sm font-medium`}
                      >
                        {i + 1}
                      </button>
                    );
                  }
                  
                  // Mostrar puntos suspensivos donde hay saltos
                  if (
                    (i === 1 && currentPage > 3) || 
                    (i === totalPages - 2 && currentPage < totalPages - 3)
                  ) {
                    return (
                      <span
                        key={i}
                        className="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-medium"
                      >
                        ...
                      </span>
                    );
                  }
                  
                  return null;
                })}
                
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium ${
                    currentPage === totalPages 
                      ? 'text-gray-300 dark:text-gray-500 cursor-not-allowed' 
                      : 'text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
                  }`}
                >
                  <span className="sr-only">Siguiente</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// PropTypes para documentación
PayrollList.propTypes = {
  // Este componente no acepta props, pero definimos esto para seguir buenas prácticas
};

export default PayrollList;