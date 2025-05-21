import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { parametersService, franchisesService } from '../../../services/api';

function ParameterForm({ initialData = null, isEditing = false, onSuccess = null }) {
  // Estado para almacenar los valores del formulario
  const [formData, setFormData] = useState({
    client: '',
    franchise: '',
    franchiseName: '',
    location: '',
    locationNumber: '',
    daysPerWeek: '',
    hoursPerDay: '',
    hourlyRate: '',
    paymentFrequency: 'quincenal',
    totalPayment: ''
  });
  
  // Cargar datos iniciales si estamos en modo edición
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);
  
  // Estado para franquicias y ubicaciones
  const [franchises, setFranchises] = useState([]);
  const [locations, setLocations] = useState([]);
  const [filteredLocations, setFilteredLocations] = useState([]);
  
  // Estados para mensajes, carga y entorno
  const [isLoading, setIsLoading] = useState(false);
  const [loadingFranchises, setLoadingFranchises] = useState(false);
  const [loadingLocations, setLoadingLocations] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isDev, setIsDev] = useState(true);

  // Detectar entorno al montar el componente
  useEffect(() => {
    const checkIsDev = () => {
      return typeof window !== 'undefined' && window.location.hostname === 'localhost';
    };
    setIsDev(checkIsDev());
    
    // Cargar franquicias cuando se monta el componente
    loadFranchises();
  }, []);
  
  // Cargar franquicias desde la API o usar datos simulados
  const loadFranchises = async () => {
    setLoadingFranchises(true);
    
    try {
      if (isDev) {
        // Datos simulados en desarrollo
        setTimeout(() => {
          const mockFranchises = [
            { id: '1', client: 'NBS', code: 'PETS', name: 'Franquicia PETS' },
            { id: '2', client: 'ABC', code: 'XYZ', name: 'Franquicia XYZ' }
          ];
          setFranchises(mockFranchises);
          setLoadingFranchises(false);
        }, 500);
      } else {
        // Cargar desde API en producción
        const data = await franchisesService.getFranchises();
        setFranchises(data);
        setLoadingFranchises(false);
      }
    } catch (error) {
      console.error('Error al cargar franquicias:', error);
      setMessage({
        type: 'error',
        text: 'Error al cargar franquicias. Por favor, recarga la página.'
      });
      setLoadingFranchises(false);
    }
  };
  
  // Cargar ubicaciones cuando cambia la franquicia seleccionada
  const loadLocations = async (franchiseId) => {
    if (!franchiseId) return;
    
    setLoadingLocations(true);
    setFilteredLocations([]);
    
    try {
      if (isDev) {
        // Datos simulados en desarrollo
        setTimeout(() => {
          const mockLocations = [
            { id: '1', franchiseId: '1', number: '123' },
            { id: '2', franchiseId: '1', number: '456' },
            { id: '3', franchiseId: '2', number: '789' }
          ];
          setLocations(mockLocations);
          const filtered = mockLocations.filter(loc => loc.franchiseId === franchiseId);
          setFilteredLocations(filtered);
          setLoadingLocations(false);
        }, 500);
      } else {
        // Cargar desde API en producción
        const data = await franchisesService.getLocations(franchiseId);
        setLocations(data);
        setFilteredLocations(data);
        setLoadingLocations(false);
      }
    } catch (error) {
      console.error('Error al cargar ubicaciones:', error);
      setMessage({
        type: 'error',
        text: 'Error al cargar ubicaciones. Por favor, selecciona otra franquicia.'
      });
      setLoadingLocations(false);
    }
  };
  
  // Actualizar franquicia seleccionada y cargar ubicaciones
  useEffect(() => {
    if (formData.franchise) {
      // Actualizar el cliente y nombre de franquicia cuando se selecciona una
      const selectedFranchise = franchises.find(f => f.id === formData.franchise);
      if (selectedFranchise) {
        setFormData(prev => ({ 
          ...prev, 
          client: selectedFranchise.client,
          franchiseName: selectedFranchise.name 
        }));
      }
      
      // Cargar ubicaciones para esta franquicia
      loadLocations(formData.franchise);
    } else {
      setFilteredLocations([]);
    }
  }, [formData.franchise, franchises]);
  
  // Actualizar número de locación cuando se selecciona una
  useEffect(() => {
    if (formData.location) {
      const selectedLocation = locations.find(loc => loc.id === formData.location);
      if (selectedLocation) {
        setFormData(prev => ({ 
          ...prev, 
          locationNumber: selectedLocation.number 
        }));
      }
    }
  }, [formData.location, locations]);
  
  // Función para calcular el pago total según la periodicidad
  const calculateTotalPayment = (days, hours, rate, frequency) => {
    days = parseFloat(days) || 0;
    hours = parseFloat(hours) || 0;
    rate = parseFloat(rate) || 0;
    
    let multiplier = 0;
    switch (frequency) {
      case 'semanal':
        multiplier = 7; // 7 días
        break;
      case 'quincenal':
        multiplier = 14; // 14 días (2 semanas)
        break;
      case 'mensual':
        multiplier = 28; // 28 días (4 semanas)
        break;
      default:
        multiplier = 14; // Por defecto quincenal
    }
    
    // La fórmula: días por semana * horas por día * pago por hora * (multiplier / 7)
    // Dividimos por 7 porque los días por semana están expresados en base a 7 días
    const totalPayment = days * hours * rate * (multiplier / 7);
    return totalPayment.toFixed(2);
  };
  
  // Calcular automáticamente el pago total según periodicidad
  useEffect(() => {
    if (formData.daysPerWeek && formData.hoursPerDay && formData.hourlyRate) {
      const totalPayment = calculateTotalPayment(
        formData.daysPerWeek,
        formData.hoursPerDay,
        formData.hourlyRate,
        formData.paymentFrequency
      );
      setFormData(prev => ({ ...prev, totalPayment }));
    }
  }, [formData.daysPerWeek, formData.hoursPerDay, formData.hourlyRate, formData.paymentFrequency]);
  
  // Manejar cambios en los campos del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  // Manejar envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });
    
    // Preparar datos para enviar a la API
    const parameterData = {
      client: formData.client,
      franchise_name: formData.franchiseName,
      location_number: formData.locationNumber,
      days_per_week: parseFloat(formData.daysPerWeek),
      hours_per_day: parseFloat(formData.hoursPerDay),
      hourly_rate: parseFloat(formData.hourlyRate),
      payment_frequency: formData.paymentFrequency,
      total_payment: parseFloat(formData.totalPayment)
    };
    
    try {
      if (isDev) {
        // Simulación en desarrollo
        console.log('Datos del formulario (simulación):', parameterData);
        console.log('Modo:', isEditing ? 'Actualización' : 'Creación');
        
        // Simular una espera de API
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mostrar mensaje de éxito
        setMessage({
          type: 'success',
          text: isEditing 
            ? 'Parámetro actualizado exitosamente' 
            : 'Parámetro creado exitosamente'
        });
      } else {
        // Llamada a la API en producción
        if (isEditing && initialData?.id) {
          // Actualizar parámetro existente
          await parametersService.updateParameter(initialData.id, parameterData);
        } else {
          // Crear nuevo parámetro
          await parametersService.createParameter(parameterData);
        }
        
        // Mostrar mensaje de éxito
        setMessage({
          type: 'success',
          text: isEditing 
            ? 'Parámetro actualizado exitosamente. Redirigiendo...' 
            : 'Parámetro creado exitosamente. Redirigiendo...'
        });
        
        // Redireccionar después de un breve momento
        setTimeout(() => {
          if (onSuccess && typeof onSuccess === 'function') {
            onSuccess();
          } else {
            window.location.href = "/admin/parameters";
          }
        }, 1500);
      }
      
      // Resetear el formulario después de un éxito solo si es un nuevo parámetro y estamos en desarrollo
      if (!isEditing && isDev) {
        setFormData({
          client: '',
          franchise: '',
          franchiseName: '',
          location: '',
          locationNumber: '',
          daysPerWeek: '',
          hoursPerDay: '',
          hourlyRate: '',
          paymentFrequency: 'quincenal',
          totalPayment: ''
        });
      }
      
      // Llamar a la función onSuccess si existe y estamos en desarrollo
      if (isDev && onSuccess && typeof onSuccess === 'function') {
        setTimeout(() => {
          onSuccess();
        }, 1500);
      }
    } catch (error) {
      console.error('Error al procesar parámetro:', error);
      setMessage({
        type: 'error',
        text: `Error al ${isEditing ? 'actualizar' : 'crear'} el parámetro: ${error.response?.data?.message || 'Verifique su conexión e intente nuevamente.'}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Mensaje de éxito o error */}
      {message.text && (
        <div className={`p-4 rounded-md ${
          message.type === 'success' 
            ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300' 
            : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300'
        }`}>
          {message.text}
        </div>
      )}
      
      <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
        {/* Cliente */}
        <div className="sm:col-span-2">
          <label htmlFor="client" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Cliente
          </label>
          <div className="mt-1">
            <input
              type="text"
              id="client"
              name="client"
              value={formData.client}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm disabled:bg-gray-100 disabled:dark:bg-gray-600"
            />
          </div>
        </div>
        
        {/* Franquicia */}
        <div className="sm:col-span-2">
          <label htmlFor="franchise" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Franquicia
          </label>
          <div className="mt-1 relative">
            <select
              id="franchise"
              name="franchise"
              value={formData.franchise}
              onChange={handleChange}
              required
              disabled={isLoading || loadingFranchises}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm disabled:bg-gray-100 disabled:dark:bg-gray-600"
            >
              <option value="">Seleccionar Franquicia</option>
              {franchises.map(franchise => (
                <option key={franchise.id} value={franchise.id}>
                  {franchise.code} - {franchise.name}
                </option>
              ))}
            </select>
            {loadingFranchises && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <div className="animate-spin h-4 w-4 border-2 border-blue-500 rounded-full border-t-transparent"></div>
              </div>
            )}
          </div>
        </div>
        
        {/* Nombre de locación - nuevo campo */}
        <div className="sm:col-span-2">
          <label htmlFor="franchiseName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Nombre de Locación
          </label>
          <div className="mt-1">
            <input
              type="text"
              id="franchiseName"
              name="franchiseName"
              value={formData.franchiseName}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm disabled:bg-gray-100 disabled:dark:bg-gray-600"
            />
          </div>
        </div>
        
        {/* Número de Locación */}
        <div className="sm:col-span-2">
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Número de Locación
          </label>
          <div className="mt-1 relative">
            <select
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              disabled={!formData.franchise || isLoading || loadingLocations}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm disabled:bg-gray-100 disabled:dark:bg-gray-600"
            >
              <option value="">Seleccionar Locación</option>
              {filteredLocations.map(location => (
                <option key={location.id} value={location.id}>
                  {location.number}
                </option>
              ))}
            </select>
            {loadingLocations && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <div className="animate-spin h-4 w-4 border-2 border-blue-500 rounded-full border-t-transparent"></div>
              </div>
            )}
          </div>
          {!formData.franchise && (
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Primero seleccione una franquicia
            </p>
          )}
        </div>
        
        {/* Entrada manual para número de locación */}
        <div className="sm:col-span-4">
          <label htmlFor="locationNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Número de Locación (Manual)
          </label>
          <div className="mt-1">
            <input
              type="text"
              id="locationNumber"
              name="locationNumber"
              value={formData.locationNumber}
              onChange={handleChange}
              required={!formData.location}
              disabled={isLoading}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm disabled:bg-gray-100 disabled:dark:bg-gray-600"
            />
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Puede ingresar manualmente o seleccionar de la lista
          </p>
        </div>
        
        {/* Días por Semana */}
        <div className="sm:col-span-2">
          <label htmlFor="daysPerWeek" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Días por Semana
          </label>
          <div className="mt-1">
            <input
              type="number"
              id="daysPerWeek"
              name="daysPerWeek"
              min="1"
              max="7"
              value={formData.daysPerWeek}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm disabled:bg-gray-100 disabled:dark:bg-gray-600"
            />
          </div>
        </div>
        
        {/* Horas por Día */}
        <div className="sm:col-span-2">
          <label htmlFor="hoursPerDay" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Horas por Día
          </label>
          <div className="mt-1">
            <input
              type="number"
              id="hoursPerDay"
              name="hoursPerDay"
              min="1"
              max="24"
              step="0.5"
              value={formData.hoursPerDay}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm disabled:bg-gray-100 disabled:dark:bg-gray-600"
            />
          </div>
        </div>
        
        {/* Pago por Hora */}
        <div className="sm:col-span-2">
          <label htmlFor="hourlyRate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Pago por Hora ($)
          </label>
          <div className="mt-1 relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 dark:text-gray-400 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              id="hourlyRate"
              name="hourlyRate"
              min="0"
              step="0.01"
              value={formData.hourlyRate}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="block w-full pl-7 pr-12 rounded-md border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm disabled:bg-gray-100 disabled:dark:bg-gray-600"
              placeholder="0.00"
            />
          </div>
        </div>
        
        {/* Periodicidad - nuevo campo */}
        <div className="sm:col-span-3">
          <label htmlFor="paymentFrequency" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Periodicidad
          </label>
          <div className="mt-1">
            <select
              id="paymentFrequency"
              name="paymentFrequency"
              value={formData.paymentFrequency}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm disabled:bg-gray-100 disabled:dark:bg-gray-600"
            >
              <option value="semanal">Semanal (7 días)</option>
              <option value="quincenal">Quincenal (14 días)</option>
              <option value="mensual">Mensual (28 días)</option>
            </select>
          </div>
        </div>
        
        {/* Pago Total (calculado automáticamente) */}
        <div className="sm:col-span-3">
          <label htmlFor="totalPayment" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Pago Total ($)
          </label>
          <div className="mt-1 relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 dark:text-gray-400 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              id="totalPayment"
              name="totalPayment"
              min="0"
              step="0.01"
              value={formData.totalPayment}
              onChange={handleChange}
              required
              disabled={true}
              className="block w-full pl-7 pr-12 rounded-md border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm bg-gray-100 dark:bg-gray-600"
              readOnly
            />
          </div>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Calculado automáticamente como: Días/Semana × (Días periodo / 7) × Horas/Día × Pago/Hora
          </p>
        </div>
      </div>
      
      <div className="pt-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={isEditing && onSuccess ? onSuccess : () => window.location.href = "/admin/parameters"}
            disabled={isLoading}
            className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (isEditing ? 'Actualizando...' : 'Guardando...') : (isEditing ? 'Actualizar' : 'Guardar')}
          </button>
        </div>
      </div>
    </form>
  );
}

// Definición de PropTypes para validar las props
ParameterForm.propTypes = {
  initialData: PropTypes.shape({
    id: PropTypes.string,
    client: PropTypes.string,
    franchise: PropTypes.string,
    franchiseName: PropTypes.string,
    location: PropTypes.string,
    locationNumber: PropTypes.string,
    daysPerWeek: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    hoursPerDay: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    hourlyRate: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    paymentFrequency: PropTypes.string,
    totalPayment: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
  }),
  isEditing: PropTypes.bool,
  onSuccess: PropTypes.func
};

export default ParameterForm;