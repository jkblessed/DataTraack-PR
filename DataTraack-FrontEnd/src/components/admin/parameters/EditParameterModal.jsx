import React, { useState, useEffect } from 'react';
import { parametersService } from '../../../services/api';

function EditParameterModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [parameterId, setParameterId] = useState(null);
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [isDev, setIsDev] = useState(true);
  const [formData, setFormData] = useState({
    client: '',
    franchiseName: '',
    locationNumber: '',
    daysPerWeek: '',
    hoursPerDay: '',
    hourlyRate: '',
    paymentFrequency: 'quincenal',
    totalPayment: ''
  });

  // Detectar entorno al montar el componente
  useEffect(() => {
    const checkIsDev = () => {
      return typeof window !== 'undefined' && window.location.hostname === 'localhost';
    };
    setIsDev(checkIsDev());
  }, []);

  // Escuchar el evento personalizado para abrir el modal
  useEffect(() => {
    function handleOpenEditModal(event) {
      if (event.detail) {
        setError(null);
        const { parameterId, parameterData } = event.detail;
        setParameterId(parameterId);
        setIsOpen(true);
        
        if (parameterData) {
          console.log("Datos recibidos para edición:", parameterData);
          setInitialData(parameterData);
          setFormData({
            client: parameterData.client || '',
            franchiseName: parameterData.franchise || '',
            locationNumber: parameterData.location || '',
            daysPerWeek: parameterData.daysPerWeek || '',
            hoursPerDay: parameterData.hoursPerDay || '',
            hourlyRate: parameterData.hourlyRate || '',
            paymentFrequency: parameterData.paymentFrequency || 'quincenal',
            totalPayment: parameterData.totalPayment || calculateTotalPayment(
              parameterData.daysPerWeek,
              parameterData.hoursPerDay,
              parameterData.hourlyRate,
              parameterData.paymentFrequency || 'quincenal'
            )
          });
          setLoading(false);
        } else {
          // Cargar los datos
          loadParameterData(parameterId);
        }
      }
    }

    // Registrar el listener para el evento personalizado
    document.addEventListener('open-edit-modal', handleOpenEditModal);

    // Limpiar el listener cuando el componente se desmonte
    return () => {
      document.removeEventListener('open-edit-modal', handleOpenEditModal);
    };
  }, []);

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

  // Manejador de cambios en los campos del formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Si cambió alguno de los campos que afectan el cálculo, actualizar total
    if (['daysPerWeek', 'hoursPerDay', 'hourlyRate', 'paymentFrequency'].includes(name)) {
      const totalPayment = calculateTotalPayment(
        name === 'daysPerWeek' ? value : formData.daysPerWeek,
        name === 'hoursPerDay' ? value : formData.hoursPerDay,
        name === 'hourlyRate' ? value : formData.hourlyRate,
        name === 'paymentFrequency' ? value : formData.paymentFrequency
      );
      
      setFormData(prevData => ({
        ...prevData,
        totalPayment
      }));
    }
  };

  // Función para cargar los datos del parámetro
  const loadParameterData = async (id) => {
    setLoading(true);
    setError(null);
    
    if (isDev) {
      // Simulación de carga de datos en entorno de desarrollo
      setTimeout(() => {
        // Datos de ejemplo para desarrollo
        const mockData = {
          id: id,
          client: 'NBS',
          franchise: 'PETS',
          location: '123',
          daysPerWeek: '3',
          hoursPerDay: '3',
          hourlyRate: '13.00',
          paymentFrequency: 'quincenal',
          totalPayment: '234.00'
        };
        
        console.log("Datos cargados (simulación):", mockData);
        setInitialData(mockData);
        setFormData({
          client: mockData.client,
          franchiseName: mockData.franchise,
          locationNumber: mockData.location,
          daysPerWeek: mockData.daysPerWeek,
          hoursPerDay: mockData.hoursPerDay,
          hourlyRate: mockData.hourlyRate,
          paymentFrequency: mockData.paymentFrequency,
          totalPayment: mockData.totalPayment
        });
        setLoading(false);
      }, 500);
    } else {
      // Carga real desde la API en producción
      try {
        const data = await parametersService.getParameter(id);
        
        console.log("Datos cargados desde API:", data);
        setInitialData(data);
        setFormData({
          client: data.client || '',
          franchiseName: data.franchise_name || '',
          locationNumber: data.location_number || '',
          daysPerWeek: data.days_per_week || '',
          hoursPerDay: data.hours_per_day || '',
          hourlyRate: data.hourly_rate || '',
          paymentFrequency: data.payment_frequency || 'quincenal',
          totalPayment: data.total_payment || calculateTotalPayment(
            data.days_per_week,
            data.hours_per_day,
            data.hourly_rate,
            data.payment_frequency || 'quincenal'
          )
        });
      } catch (err) {
        console.error("Error al cargar el parámetro:", err);
        setError("No se pudieron cargar los datos. Verifique su conexión e intente nuevamente.");
        setInitialData(null);
      } finally {
        setLoading(false);
      }
    }
  };
  
  // Manejar envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setSaving(true);
    setError(null);
    
    // Preparar los datos para enviar al servidor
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
    
    if (isDev) {
      // Simulación en desarrollo
      console.log("Enviando datos (simulación):", parameterData);
      
      // Simular una petición exitosa
      setTimeout(() => {
        setSaving(false);
        closeModal();
        
        // Notificar éxito
        alert("Parámetro actualizado correctamente");
      }, 800);
    } else {
      // Envío real a la API en producción
      try {
        await parametersService.updateParameter(parameterId, parameterData);
        
        // Cerrar modal y notificar éxito
        closeModal();
        
        // Recargar la página para ver los cambios
        window.location.reload();
      } catch (err) {
        console.error("Error al actualizar el parámetro:", err);
        setError("Error al guardar los cambios: " + (err.response?.data?.message || "Verifique su conexión e intente nuevamente"));
        setSaving(false);
      }
    }
  };
  
  // Función para cerrar el modal
  const closeModal = () => {
    setIsOpen(false);
    // Retrasar la limpieza de los datos hasta que la animación se complete
    setTimeout(() => {
      setInitialData(null);
      setParameterId(null);
      setSaving(false);
      setError(null);
      setFormData({
        client: '',
        franchiseName: '',
        locationNumber: '',
        daysPerWeek: '',
        hoursPerDay: '',
        hourlyRate: '',
        paymentFrequency: 'quincenal',
        totalPayment: ''
      });
    }, 300);
  };
  
  // Manejar clic fuera del modal para cerrarlo
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      closeModal();
    }
  };

  // Renderizar el formulario completo
  const renderForm = () => {
    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-4 mb-4 rounded-md bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300">
            {error}
          </div>
        )}
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Cliente
            </label>
            <input 
              type="text" 
              name="client"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              value={formData.client}
              onChange={handleInputChange}
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Nombre de Locación
            </label>
            <input 
              type="text" 
              name="franchiseName"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              value={formData.franchiseName}
              onChange={handleInputChange}
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Número de Locación
            </label>
            <input 
              type="text" 
              name="locationNumber"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              value={formData.locationNumber}
              onChange={handleInputChange}
              disabled={saving}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Días por Semana
            </label>
            <input 
              type="number" 
              name="daysPerWeek"
              min="1"
              max="7"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              value={formData.daysPerWeek}
              onChange={handleInputChange}
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Horas por Día
            </label>
            <input 
              type="number" 
              name="hoursPerDay"
              min="1"
              max="24"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              value={formData.hoursPerDay}
              onChange={handleInputChange}
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Pago por Hora ($)
            </label>
            <input 
              type="number" 
              name="hourlyRate"
              min="0"
              step="0.01"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              value={formData.hourlyRate}
              onChange={handleInputChange}
              disabled={saving}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Periodicidad
            </label>
            <select
              name="paymentFrequency"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              value={formData.paymentFrequency}
              onChange={handleInputChange}
              disabled={saving}
            >
              <option value="semanal">Semanal</option>
              <option value="quincenal">Quincenal</option>
              <option value="mensual">Mensual</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Pago Total ($)
            </label>
            <input 
              type="number" 
              name="totalPayment"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white sm:text-sm bg-gray-100 dark:bg-gray-600"
              value={formData.totalPayment}
              readOnly
              disabled={saving}
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Calculado automáticamente según la periodicidad
            </p>
          </div>
        </div>
        
        <div className="flex justify-end space-x-3">
          <button 
            type="button" 
            onClick={closeModal}
            className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
            disabled={saving}
          >
            Cancelar
          </button>
          <button 
            type="submit"
            className="py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50"
            disabled={saving}
          >
            {saving ? 'Guardando...' : 'Actualizar'}
          </button>
        </div>
      </form>
    );
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300"
      onClick={handleBackdropClick}
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl transform transition-all duration-300 scale-100 opacity-100"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Editar Parámetro #{parameterId}
            </h2>
            <button
              onClick={closeModal}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              disabled={saving}
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            initialData ? renderForm() : (
              <div className="py-12 text-center text-gray-500 dark:text-gray-400">
                No se pudieron cargar los datos del parámetro.
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default EditParameterModal;