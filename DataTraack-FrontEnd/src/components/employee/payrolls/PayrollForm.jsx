import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { parametersService, payrollsService } from '../../../services/api';
import { formatCurrency } from '../../../scripts/components/payrollUtils';

/**
 * Componente de formulario para crear/editar nóminas
 * Versión actualizada con conexión a la API y filtrado por empresa
 */
function PayrollForm() {
  // Estados
  const [formData, setFormData] = useState({
    clientId: '',
    franchiseId: '',
    locationId: '',
    payPeriod: '',
    startDate: '',
    endDate: '',
    additionalNotes: '',
    totalPayment: '' // Ahora es un campo editable por el usuario
  });
  
  // Estados para opciones de selección
  const [clients, setClients] = useState([]);
  const [franchises, setFranchises] = useState([]);
  const [locations, setLocations] = useState([]);
  const [parameters, setParameters] = useState(null);
  
  // Estados para manejo de UI
  const [loading, setLoading] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);
  const [loadingFranchises, setLoadingFranchises] = useState(false);
  const [loadingLocations, setLoadingLocations] = useState(false);
  const [loadingParameters, setLoadingParameters] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isDev, setIsDev] = useState(true);
  
  // Referencias
  const formRef = useRef(null);

  // Detectar entorno al montar el componente
  useEffect(() => {
    const checkIsDev = () => {
      return typeof window !== 'undefined' && window.location.hostname === 'localhost';
    };
    setIsDev(checkIsDev());
    
    // Cargar clientes cuando se monta el componente
    loadClients();
  }, []);

  // Cargar clientes desde la API o usar datos simulados
  const loadClients = async () => {
    setLoadingClients(true);
    
    try {
      if (isDev) {
        // Datos simulados en desarrollo
        setTimeout(() => {
          const mockClients = [
            { id: '1', name: 'Cliente ABC' },
            { id: '2', name: 'Cliente XYZ' },
            { id: '3', name: 'Cliente 123' }
          ];
          setClients(mockClients);
          setLoadingClients(false);
        }, 500);
      } else {
        // Cargar desde API en producción - los clientes se filtran por empresa automáticamente gracias al interceptor
        const data = await parametersService.getClientsList();
        setClients(data);
        setLoadingClients(false);
      }
    } catch (error) {
      console.error('Error al cargar clientes:', error);
      setError('Error al cargar la lista de clientes. Por favor, recarga la página.');
      setLoadingClients(false);
    }
  };

  // Cargar franquicias cuando cambia el cliente seleccionado
  useEffect(() => {
    if (formData.clientId) {
      loadFranchises(formData.clientId);
    } else {
      setFranchises([]);
      setFormData(prev => ({
        ...prev,
        franchiseId: '',
        locationId: ''
      }));
    }
  }, [formData.clientId]);

  // Función para cargar franquicias según el cliente seleccionado
  const loadFranchises = async (clientId) => {
    if (!clientId) return;
    
    setLoadingFranchises(true);
    setFranchises([]);
    
    try {
      if (isDev) {
        // Datos simulados en desarrollo
        setTimeout(() => {
          const mockFranchises = {
            '1': [
              { id: '101', name: 'Franquicia ABC-1', code: 'ABC1' },
              { id: '102', name: 'Franquicia ABC-2', code: 'ABC2' }
            ],
            '2': [
              { id: '201', name: 'Franquicia XYZ-1', code: 'XYZ1' },
              { id: '202', name: 'Franquicia XYZ-2', code: 'XYZ2' }
            ],
            '3': [
              { id: '301', name: 'Franquicia 123-1', code: '1231' },
              { id: '302', name: 'Franquicia 123-2', code: '1232' }
            ]
          };
          
          setFranchises(mockFranchises[clientId] || []);
          setLoadingFranchises(false);
        }, 500);
      } else {
        // Cargar desde API en producción
        const data = await parametersService.getFranchisesByClient(clientId);
        setFranchises(data);
        setLoadingFranchises(false);
      }
    } catch (error) {
      console.error('Error al cargar franquicias:', error);
      setError('Error al cargar franquicias. Por favor, selecciona otro cliente.');
      setLoadingFranchises(false);
    }
  };

  // Cargar ubicaciones cuando cambia la franquicia seleccionada
  useEffect(() => {
    if (formData.franchiseId) {
      loadLocations(formData.franchiseId);
    } else {
      setLocations([]);
      setFormData(prev => ({
        ...prev,
        locationId: ''
      }));
    }
  }, [formData.franchiseId]);

  // Función para cargar ubicaciones según la franquicia seleccionada
  const loadLocations = async (franchiseId) => {
    if (!franchiseId) return;
    
    setLoadingLocations(true);
    setLocations([]);
    
    try {
      if (isDev) {
        // Datos simulados en desarrollo
        setTimeout(() => {
          const mockLocations = {
            '101': [
              { id: '1001', name: 'Ubicación ABC-1-1', number: '001' },
              { id: '1002', name: 'Ubicación ABC-1-2', number: '002' }
            ],
            '102': [
              { id: '1003', name: 'Ubicación ABC-2-1', number: '003' },
              { id: '1004', name: 'Ubicación ABC-2-2', number: '004' }
            ],
            '201': [
              { id: '2001', name: 'Ubicación XYZ-1-1', number: '001' },
              { id: '2002', name: 'Ubicación XYZ-1-2', number: '002' }
            ]
            // ... más ubicaciones simuladas
          };
          
          setLocations(mockLocations[franchiseId] || []);
          setLoadingLocations(false);
        }, 500);
      } else {
        // Cargar desde API en producción
        const data = await parametersService.getLocationsByFranchise(franchiseId);
        setLocations(data);
        setLoadingLocations(false);
      }
    } catch (error) {
      console.error('Error al cargar ubicaciones:', error);
      setError('Error al cargar ubicaciones. Por favor, selecciona otra franquicia.');
      setLoadingLocations(false);
    }
  };

  // Cargar parámetros para la ubicación seleccionada
  useEffect(() => {
    if (formData.locationId) {
      loadParameters(formData.locationId);
    } else {
      setParameters(null);
    }
  }, [formData.locationId]);

  // Función para cargar parámetros según la ubicación seleccionada
  const loadParameters = async (locationId) => {
    if (!locationId) return;
    
    setLoadingParameters(true);
    
    try {
      if (isDev) {
        // Datos simulados en desarrollo
        setTimeout(() => {
          const mockParameters = {
            '1001': {
              id: 'param-1001',
              client: 'Cliente ABC',
              franchise_name: 'Franquicia ABC-1',
              location_number: '001',
              days_per_week: 5,
              hours_per_day: 8,
              hourly_rate: 15.50,
              payment_frequency: 'quincenal',
              payment_amount: 300.00, // Monto predefinido para esta ubicación
              payment_days: 14 // Días predefinidos para esta ubicación
            },
            '2001': {
              id: 'param-2001',
              client: 'Cliente XYZ',
              franchise_name: 'Franquicia XYZ-1',
              location_number: '001',
              days_per_week: 3,
              hours_per_day: 6,
              hourly_rate: 18.75,
              payment_frequency: 'semanal',
              payment_amount: 150.00, // Monto predefinido para esta ubicación
              payment_days: 7 // Días predefinidos para esta ubicación
            }
            // ... más parámetros simulados
          };
          
          setParameters(mockParameters[locationId] || null);
          setLoadingParameters(false);
        }, 500);
      } else {
        // Cargar desde API en producción
        const data = await parametersService.getParametersByLocation(locationId);
        setParameters(data);
        setLoadingParameters(false);
      }
    } catch (error) {
      console.error('Error al cargar parámetros:', error);
      setError('Error al cargar los parámetros de pago. Por favor, selecciona otra ubicación.');
      setLoadingParameters(false);
    }
  };

  // Actualizar el periodo de pago basado en los parámetros cargados
  useEffect(() => {
    if (parameters) {
      // Mapear los valores de frecuencia de pago del backend a los valores del formulario
      const payPeriodMap = {
        'semanal': 'weekly',
        'quincenal': 'biweekly',
        'mensual': 'monthly'
      };
      
      setFormData(prev => ({
        ...prev,
        payPeriod: payPeriodMap[parameters.payment_frequency] || '',
        // Ahora no establecemos automáticamente el totalPayment para que el usuario pueda ingresarlo
      }));
    }
  }, [parameters]);

  // Verificar el período de fechas
  const verifyPaymentPeriod = () => {
    if (!parameters || !formData.startDate || !formData.endDate) {
      return null;
    }
    
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    
    // Calcular la diferencia en días
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 para incluir el día de inicio
    
    // Verificar si la diferencia coincide con el período de pago configurado
    const expectedDays = parameters.payment_days;
    const isValid = diffDays === expectedDays;
    
    return {
      isValid,
      message: isValid 
        ? `Período correcto (${diffDays} días)`
        : `El período seleccionado (${diffDays} días) no coincide con el período de pago configurado (${expectedDays} días)`
    };
  };

  // Verificar si el monto ingresado es válido (no puede exceder el máximo permitido)
  const verifyPaymentAmount = () => {
    if (!parameters || !formData.totalPayment) {
      return null;
    }
    
    const userAmount = parseFloat(formData.totalPayment);
    const maxAmount = parseFloat(parameters.payment_amount || 0);
    
    const isValid = userAmount <= maxAmount;
    
    return {
      isValid,
      message: isValid 
        ? `Monto válido`
        : `El monto ingresado (${formatCurrency(userAmount)}) excede el máximo permitido (${formatCurrency(maxAmount)})`
    };
  };

  // Handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      // Validar el formulario
      const requiredFields = ['clientId', 'franchiseId', 'locationId', 'payPeriod', 'startDate', 'endDate', 'totalPayment'];
      const missingFields = requiredFields.filter(field => !formData[field]);
      
      if (missingFields.length > 0) {
        throw new Error('Por favor, completa todos los campos obligatorios.');
      }
      
      // Verificar que el período es válido
      const periodVerification = verifyPaymentPeriod();
      if (periodVerification && !periodVerification.isValid) {
        throw new Error('El período de fechas no coincide con el período de pago configurado.');
      }
      
      // Verificar que el monto no excede el máximo permitido
      const amountVerification = verifyPaymentAmount();
      if (amountVerification && !amountVerification.isValid) {
        throw new Error('El monto ingresado excede el máximo permitido por el administrador.');
      }
      
      // Obtener referencias a los archivos
      const ticketInput = document.getElementById('ticket-file-input');
      const workProofInput = document.getElementById('workproof-file-input');
      
      // Verificar que hay un ticket subido
      if (!ticketInput || !ticketInput.files[0]) {
        throw new Error('Debes subir una foto del ticket de trabajo.');
      }
      
      // Preparar los datos para enviar a la API
      const payrollData = {
        client_id: formData.clientId,
        franchise_id: formData.franchiseId,
        location_id: formData.locationId,
        pay_period: formData.payPeriod,
        start_date: formData.startDate,
        end_date: formData.endDate,
        total_payment: parseFloat(formData.totalPayment),
        additional_notes: formData.additionalNotes || '',
        // Valores predefinidos tomados de los parámetros
        days_worked: parameters.payment_days || 0,
        hours_worked: parameters.days_per_week * parameters.hours_per_day || 0
      };
      
      if (isDev) {
        // En desarrollo, simular una operación exitosa
        console.log('Datos de la nómina (simulación):', payrollData);
        console.log('Ticket:', ticketInput.files[0]);
        console.log('Evidencias:', workProofInput ? Array.from(workProofInput.files) : []);
        
        // Simular tiempo de carga
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Simulación de éxito
        setSuccess(true);
        
        // Notificar al parent (botón de submit) que el formulario está listo
        document.dispatchEvent(new CustomEvent('payroll-form-valid', { detail: { valid: true } }));
      } else {
        // En producción, enviar los datos reales a la API
        
        // Crear un FormData para los archivos
        const formDataToSend = new FormData();
        
        // Añadir los datos de la nómina
        Object.keys(payrollData).forEach(key => {
          formDataToSend.append(key, payrollData[key]);
        });
        
        // Añadir el archivo de ticket
        formDataToSend.append('ticket', ticketInput.files[0]);
        
        // Añadir archivos de evidencia si existen
        if (workProofInput && workProofInput.files.length > 0) {
          for (let i = 0; i < workProofInput.files.length; i++) {
            formDataToSend.append('work_proof', workProofInput.files[i]);
          }
        }
        
        // Enviar la petición a la API
        await payrollsService.createPayroll(formDataToSend);
        
        // Éxito en la operación
        setSuccess(true);
        
        // Notificar al parent que el formulario está listo
        document.dispatchEvent(new CustomEvent('payroll-form-valid', { detail: { valid: true } }));
        
        // Redireccionar a la página de listado después de un tiempo
        setTimeout(() => {
          window.location.href = '/employee?success=true';
        }, 2000);
      }
    } catch (err) {
      setError(err.message || 'Error al procesar la nómina.');
      
      // Notificar al parent que el formulario tiene errores
      document.dispatchEvent(new CustomEvent('payroll-form-valid', { detail: { valid: false } }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} ref={formRef} className="space-y-6">
      {/* Mensajes de estado */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-md border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300">
          <div className="flex">
            <svg className="h-5 w-5 text-red-400 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p>{error}</p>
          </div>
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-md border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300">
          <div className="flex">
            <svg className="h-5 w-5 text-green-400 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p>Datos guardados correctamente.</p>
          </div>
        </div>
      )}
      
      {/* Campos del formulario - Primera sección: Cliente, Franquicia y Ubicación */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Cliente */}
        <div>
          <label htmlFor="clientId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Cliente <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="clientId"
              name="clientId"
              value={formData.clientId}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
              required
              disabled={loading || loadingClients}
            >
              <option value="">Selecciona un cliente</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
            {loadingClients && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <div className="animate-spin h-4 w-4 border-2 border-blue-500 rounded-full border-t-transparent"></div>
              </div>
            )}
          </div>
        </div>
        
        {/* Franquicia */}
        <div>
          <label htmlFor="franchiseId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Franquicia <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="franchiseId"
              name="franchiseId"
              value={formData.franchiseId}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
              required
              disabled={loading || !formData.clientId || loadingFranchises}
            >
              <option value="">Selecciona una franquicia</option>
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
          {!formData.clientId && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Primero selecciona un cliente
            </p>
          )}
        </div>
        
        {/* Ubicación */}
        <div>
          <label htmlFor="locationId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Ubicación <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="locationId"
              name="locationId"
              value={formData.locationId}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
              disabled={loading || !formData.franchiseId || loadingLocations}
              required
            >
              <option value="">Selecciona una ubicación</option>
              {locations.map(location => (
                <option key={location.id} value={location.id}>
                  {location.number} - {location.name}
                </option>
              ))}
            </select>
            {loadingLocations && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <div className="animate-spin h-4 w-4 border-2 border-blue-500 rounded-full border-t-transparent"></div>
              </div>
            )}
          </div>
          {!formData.franchiseId && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Primero selecciona una franquicia
            </p>
          )}
        </div>
      </div>
      
      {/* Parámetros de pago - cargados automáticamente */}
      {parameters && (
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md border border-blue-200 dark:border-blue-800">
          <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-2">Parámetros de la ubicación seleccionada</h3>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-4 text-sm text-blue-700 dark:text-blue-300">
            <div>
              <span className="font-medium">Días por semana:</span> {parameters.days_per_week}
            </div>
            <div>
              <span className="font-medium">Horas por día:</span> {parameters.hours_per_day}
            </div>
            <div>
              <span className="font-medium">Pago por hora:</span> ${parameters.hourly_rate.toFixed(2)}
            </div>
            <div>
              <span className="font-medium">Periodicidad:</span> {parameters.payment_frequency}
            </div>
            {parameters.payment_amount && (
              <div className="md:col-span-4">
                <span className="font-medium">Monto máximo permitido:</span> ${parseFloat(parameters.payment_amount).toFixed(2)} por {parameters.payment_days} días
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Periodo de pago */}
      <div>
        <label htmlFor="payPeriod" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Período de Pago <span className="text-red-500">*</span>
        </label>
        <select
          id="payPeriod"
          name="payPeriod"
          value={formData.payPeriod}
          onChange={handleChange}
          className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
          required
          disabled={loading || loadingParameters || !parameters}
        >
          <option value="">Selecciona un período</option>
          <option value="weekly">Semanal (7 días)</option>
          <option value="biweekly">Quincenal (14 días)</option>
          <option value="monthly">Mensual (28 días)</option>
        </select>
        {!parameters && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Primero selecciona una ubicación
          </p>
        )}
      </div>
      
      {/* Fechas y total a pagar */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Fecha de inicio */}
        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Fecha de Inicio <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            id="startDate"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
            required
            disabled={loading}
          />
        </div>
        
        {/* Fecha de fin */}
        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Fecha de Fin <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            id="endDate"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50 ${
              verifyPaymentPeriod() && !verifyPaymentPeriod().isValid
                ? 'border-red-300 dark:border-red-600'
                : 'border-gray-300 dark:border-gray-600'
            }`}
            min={formData.startDate || ''}
            required
            disabled={loading || !formData.startDate}
          />
          {verifyPaymentPeriod() && !verifyPaymentPeriod().isValid && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-400">
              {verifyPaymentPeriod().message}
            </p>
          )}
        </div>
        
        {/* Total a pagar (ingresado por el usuario pero validado) */}
        <div>
          <label htmlFor="totalPayment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Total a Pagar <span className="text-red-500">*</span>
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 dark:text-gray-400 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              id="totalPayment"
              name="totalPayment"
              className={`block w-full pl-7 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50 ${
                verifyPaymentAmount() && !verifyPaymentAmount().isValid
                  ? 'border-red-300 dark:border-red-600'
                  : 'border-gray-300 dark:border-gray-600'
              }`}
              value={formData.totalPayment}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="0.00"
              required
              disabled={loading || !parameters}
            />
          </div>
          {parameters && parameters.payment_amount && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Monto máximo permitido: ${formatCurrency(parseFloat(parameters.payment_amount))}
            </p>
          )}
          {/* Mostrar el mensaje de validación del monto si existe */}
          {verifyPaymentAmount() && !verifyPaymentAmount().isValid && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-400">
              {verifyPaymentAmount().message}
            </p>
          )}
        </div>
      </div>
      
      {/* Carga de archivos */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Foto del ticket */}
        <div>
          <label htmlFor="ticket-file-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Foto del Ticket <span className="text-red-500">*</span>
          </label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4h-12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="flex text-sm text-gray-600 dark:text-gray-400">
                <label htmlFor="ticket-file-input" className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-blue-600 dark:text-blue-500 hover:text-blue-500 dark:hover:text-blue-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                  <span>Subir archivo</span>
                  <input 
                    id="ticket-file-input" 
                    name="ticket" 
                    type="file" 
                    className="sr-only" 
                    accept="image/*"
                    disabled={loading}
                    required
                  />
                </label>
                <p className="pl-1">o arrastra y suelta</p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                PNG, JPG, GIF hasta 10MB
              </p>
            </div>
          </div>
        </div>
        
        {/* Constancia de trabajo */}
        <div>
          <label htmlFor="workproof-file-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Constancia de Trabajo
          </label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4h-12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="flex text-sm text-gray-600 dark:text-gray-400">
                <label htmlFor="workproof-file-input" className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-blue-600 dark:text-blue-500 hover:text-blue-500 dark:hover:text-blue-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                  <span>Subir archivo</span>
                  <input 
                    id="workproof-file-input" 
                    name="workProof" 
                    type="file" 
                    className="sr-only" 
                    accept="image/*,.pdf"
                    disabled={loading}
                    multiple
                  />
                </label>
                <p className="pl-1">o arrastra y suelta</p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                PNG, JPG, PDF hasta 10MB
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Notas adicionales */}
      <div>
        <label htmlFor="additionalNotes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Notas Adicionales
        </label>
        <textarea
          id="additionalNotes"
          name="additionalNotes"
          value={formData.additionalNotes}
          onChange={handleChange}
          rows="4"
          className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
          placeholder="Añade cualquier información adicional relevante para tu nómina..."
          disabled={loading}
        ></textarea>
      </div>
      
      {/* Botón oculto para validación interna */}
      <button type="submit" className="hidden" aria-hidden="true">Validar</button>
    </form>
  );
}

// PropTypes para documentación
PayrollForm.propTypes = {
  // Este componente no acepta props externas
};

export default PayrollForm;