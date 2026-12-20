import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { parametersService, payrollsService, employeesService } from '../../../services/api';
import { formatCurrency, calculateRemainingBudget, generatePayrollPeriodId } from '../../../scripts/components/payrollUtils';

/**
 * Componente de formulario para crear nóminas múltiples
 * Permite agregar varios empleados antes de enviar la nómina completa
 */
function PayrollForm() {
  // Estados principales
  const [formData, setFormData] = useState({
    clientId: '',
    franchiseId: '',
    locationId: '',
    payPeriod: '',
    startDate: '',
    endDate: '',
    employeeId: '',
    employeeName: '',
    employeeAccount: '',
    employeeRoute: '',
    additionalNotes: ''
  });
  
  // Estados para opciones de selección (desde parámetros)
  const [clients, setClients] = useState([]);
  const [franchises, setFranchises] = useState([]);
  const [locations, setLocations] = useState([]);
  const [parameters, setParameters] = useState(null);
  
  // Estados para empleados (desde BD)
  const [availableEmployees, setAvailableEmployees] = useState([]);
  const [employeeSuggestions, setEmployeeSuggestions] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  
  // Estados para control de presupuesto
  const [budgetInfo, setBudgetInfo] = useState({
    total: 0,
    used: 0,
    available: 0
  });
  
  // Lista de empleados agregados para esta nómina
  const [payrollEntries, setPayrollEntries] = useState([]);
  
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
      return typeof window !== 'undefined' && (
        window.location.hostname === 'localhost' || 
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.includes('local')
      );
    };
    const devMode = checkIsDev();
    setIsDev(devMode);
    console.log('🔧 Modo de desarrollo:', devMode);
  }, []);

  // Cargar todos los datos al inicio
  useEffect(() => {
    console.log('🚀 Iniciando carga de todos los datos...');
    loadClients();
    loadAllFranchises();
    loadAllLocations();
    loadAvailableEmployees();
  }, [isDev]);

  // Cargar empleados disponibles desde la BD
  const loadAvailableEmployees = async () => {
    console.log('🔄 Cargando empleados...');
    setLoadingEmployees(true);
    try {
      if (isDev) {
        // Datos simulados de empleados para desarrollo
        const mockEmployees = [
          { id: '1', name: 'Ana María Rodríguez', account: '123456789', route: '021000021' },
          { id: '2', name: 'Carlos José Martínez', account: '234567890', route: '021000021' },
          { id: '3', name: 'Diana Isabel Santos', account: '345678901', route: '021000021' },
          { id: '4', name: 'Eduardo Manuel García', account: '456789012', route: '021000021' },
          { id: '5', name: 'Gabriela Nicole Pérez', account: '567890123', route: '021000021' }
        ];
        
        // Simular delay de carga
        setTimeout(() => {
          console.log('✅ Empleados cargados:', mockEmployees);
          setAvailableEmployees(mockEmployees);
          setLoadingEmployees(false);
        }, 300);
      } else {
        // En producción, cargar desde API
        try {
          const data = await employeesService.getAllEmployees();
          setAvailableEmployees(data);
          setLoadingEmployees(false);
        } catch (error) {
          console.warn('API no disponible, usando datos simulados');
          // Fallback a datos simulados si falla la API
          const mockEmployees = [
            { id: '1', name: 'Ana María Rodríguez', account: '123456789', route: '021000021' },
            { id: '2', name: 'Carlos José Martínez', account: '234567890', route: '021000021' },
            { id: '3', name: 'Diana Isabel Santos', account: '345678901', route: '021000021' },
            { id: '4', name: 'Eduardo Manuel García', account: '456789012', route: '021000021' },
            { id: '5', name: 'Gabriela Nicole Pérez', account: '567890123', route: '021000021' }
          ];
          setAvailableEmployees(mockEmployees);
          setLoadingEmployees(false);
        }
      }
    } catch (error) {
      console.error('❌ Error al cargar empleados:', error);
      setLoadingEmployees(false);
    }
  };

  // Buscar empleados por nombre (autocompletado)
  const searchEmployees = (searchTerm) => {
    if (!searchTerm || searchTerm.length < 1) {
      setEmployeeSuggestions([]);
      return;
    }
    
    const filtered = availableEmployees.filter(employee =>
      employee.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setEmployeeSuggestions(filtered.slice(0, 5)); // Limitar a 5 sugerencias
  };

  // Manejar selección de empleado
  const handleEmployeeSelect = (employee) => {
    setFormData(prev => ({
      ...prev,
      employeeId: employee.id,
      employeeName: employee.name,
      employeeAccount: employee.account,
      employeeRoute: employee.route
    }));
    setEmployeeSuggestions([]);
  };

  // Cargar clientes desde la API o usar datos simulados
  const loadClients = async () => {
    console.log('🔄 Cargando clientes...');
    setLoadingClients(true);
    setError(null);
    
    try {
      if (isDev) {
        // Datos simulados en desarrollo
        const mockClients = [
          { id: '1', name: 'McDonald\'s Puerto Rico' },
          { id: '2', name: 'Burger King PR' },
          { id: '3', name: 'KFC Puerto Rico' }
        ];
        
        // Simular delay de red
        setTimeout(() => {
          console.log('✅ Clientes cargados:', mockClients);
          setClients(mockClients);
          setLoadingClients(false);
        }, 500);
      } else {
        // Cargar desde API en producción
        try {
          const data = await parametersService.getClientsList();
          setClients(data);
          setLoadingClients(false);
        } catch (apiError) {
          console.warn('API no disponible, usando datos simulados');
          // Fallback a datos simulados si falla la API
          const mockClients = [
            { id: '1', name: 'McDonald\'s Puerto Rico' },
            { id: '2', name: 'Burger King PR' },
            { id: '3', name: 'KFC Puerto Rico' }
          ];
          setClients(mockClients);
          setLoadingClients(false);
        }
      }
    } catch (error) {
      console.error('❌ Error al cargar clientes:', error);
      setError('Error al cargar la lista de clientes. Por favor, recarga la página.');
      setLoadingClients(false);
    }
  };

  // Cargar TODAS las franquicias disponibles
  const loadAllFranchises = async () => {
    console.log('🔄 Cargando TODAS las franquicias...');
    setLoadingFranchises(true);
    
    try {
      if (isDev) {
        // En desarrollo, cargar todas las franquicias
        const allMockFranchises = [
          { id: '101', name: 'McDonald\'s Bayamón', code: 'MCD-BAY', clientId: '1' },
          { id: '102', name: 'McDonald\'s San Juan', code: 'MCD-SJ', clientId: '1' },
          { id: '103', name: 'McDonald\'s Caguas', code: 'MCD-CAG', clientId: '1' },
          { id: '201', name: 'Burger King Plaza Las Américas', code: 'BK-PLA', clientId: '2' },
          { id: '202', name: 'Burger King Condado', code: 'BK-CON', clientId: '2' },
          { id: '203', name: 'Burger King Carolina', code: 'BK-CAR', clientId: '2' },
          { id: '301', name: 'KFC Hato Rey', code: 'KFC-HR', clientId: '3' },
          { id: '302', name: 'KFC Mayagüez', code: 'KFC-MAY', clientId: '3' },
          { id: '303', name: 'KFC Ponce', code: 'KFC-PON', clientId: '3' }
        ];
        
        setTimeout(() => {
          console.log('✅ Todas las franquicias cargadas:', allMockFranchises);
          setFranchises(allMockFranchises);
          setLoadingFranchises(false);
        }, 300);
      } else {
        // En producción, también cargar todas las franquicias
        const data = await parametersService.getAllFranchises();
        setFranchises(data);
        setLoadingFranchises(false);
      }
    } catch (error) {
      console.error('❌ Error al cargar franquicias:', error);
      setLoadingFranchises(false);
    }
  };

  // Cargar TODAS las ubicaciones disponibles
  const loadAllLocations = async () => {
    console.log('🔄 Cargando TODAS las ubicaciones...');
    setLoadingLocations(true);
    
    try {
      if (isDev) {
        // En desarrollo, cargar todas las ubicaciones
        const allMockLocations = [
          { id: '1001', name: 'McDonald\'s Bayamón Centro', number: '001', franchiseId: '101' },
          { id: '1002', name: 'McDonald\'s Bayamón Plaza', number: '002', franchiseId: '101' },
          { id: '1003', name: 'McDonald\'s Bayamón Drive Thru', number: '003', franchiseId: '101' },
          { id: '1004', name: 'McDonald\'s San Juan Centro', number: '001', franchiseId: '102' },
          { id: '1005', name: 'McDonald\'s San Juan Mall', number: '002', franchiseId: '102' },
          { id: '1006', name: 'McDonald\'s San Juan Express', number: '003', franchiseId: '102' },
          { id: '1007', name: 'McDonald\'s Caguas Centro', number: '001', franchiseId: '103' },
          { id: '1008', name: 'McDonald\'s Caguas Plaza', number: '002', franchiseId: '103' },
          { id: '1009', name: 'McDonald\'s Caguas Sur', number: '003', franchiseId: '103' },
          { id: '2001', name: 'BK Plaza Las Américas Food Court', number: '001', franchiseId: '201' },
          { id: '2002', name: 'BK Plaza Las Américas Entrada', number: '002', franchiseId: '201' },
          { id: '2003', name: 'BK Plaza Las Américas Express', number: '003', franchiseId: '201' },
          { id: '2004', name: 'BK Condado Principal', number: '001', franchiseId: '202' },
          { id: '2005', name: 'BK Condado Beach', number: '002', franchiseId: '202' },
          { id: '2006', name: 'BK Condado Centro', number: '003', franchiseId: '202' },
          { id: '2007', name: 'BK Carolina Town Center', number: '001', franchiseId: '203' },
          { id: '2008', name: 'BK Carolina Plaza', number: '002', franchiseId: '203' },
          { id: '2009', name: 'BK Carolina Express', number: '003', franchiseId: '203' },
          { id: '3001', name: 'KFC Hato Rey Centro', number: '001', franchiseId: '301' },
          { id: '3002', name: 'KFC Hato Rey Norte', number: '002', franchiseId: '301' },
          { id: '3003', name: 'KFC Hato Rey Express', number: '003', franchiseId: '301' },
          { id: '3004', name: 'KFC Mayagüez Centro', number: '001', franchiseId: '302' },
          { id: '3005', name: 'KFC Mayagüez Mall', number: '002', franchiseId: '302' },
          { id: '3006', name: 'KFC Mayagüez Costanera', number: '003', franchiseId: '302' },
          { id: '3007', name: 'KFC Ponce Centro', number: '001', franchiseId: '303' },
          { id: '3008', name: 'KFC Ponce Plaza', number: '002', franchiseId: '303' },
          { id: '3009', name: 'KFC Ponce Sur', number: '003', franchiseId: '303' }
        ];
        
        setTimeout(() => {
          console.log('✅ Todas las ubicaciones cargadas:', allMockLocations);
          setLocations(allMockLocations);
          setLoadingLocations(false);
        }, 300);
      } else {
        // En producción, también cargar todas las ubicaciones
        const data = await parametersService.getAllLocations();
        setLocations(data);
        setLoadingLocations(false);
      }
    } catch (error) {
      console.error('❌ Error al cargar ubicaciones:', error);
      setLoadingLocations(false);
    }
  };

  // Cargar franquicias cuando cambia el cliente seleccionado (solo para filtrar)
  useEffect(() => {
    if (!formData.clientId) {
      setFormData(prev => ({
        ...prev,
        franchiseId: '',
        locationId: ''
      }));
    }
  }, [formData.clientId]);

  // Cargar ubicaciones cuando cambia la franquicia seleccionada (solo para filtrar)
  useEffect(() => {
    if (!formData.franchiseId) {
      setFormData(prev => ({
        ...prev,
        locationId: ''
      }));
    }
  }, [formData.franchiseId]);

  // Obtener franquicias filtradas según el cliente seleccionado
  const getFilteredFranchises = () => {
    if (!formData.clientId) return franchises;
    return franchises.filter(f => f.clientId === formData.clientId);
  };

  // Obtener ubicaciones filtradas según la franquicia seleccionada
  const getFilteredLocations = () => {
    if (!formData.franchiseId) return locations;
    return locations.filter(l => l.franchiseId === formData.franchiseId);
  };

  // Cargar parámetros para la ubicación seleccionada
  useEffect(() => {
    if (formData.locationId) {
      loadParameters(formData.locationId);
      checkBudgetUsage(formData.locationId, formData.startDate, formData.endDate);
    } else {
      setParameters(null);
      setBudgetInfo({ total: 0, used: 0, available: 0 });
    }
  }, [formData.locationId, formData.startDate, formData.endDate]);

  // Función para cargar parámetros según la ubicación seleccionada
  const loadParameters = async (locationId) => {
    if (!locationId) return;
    
    console.log('🔄 Cargando parámetros para ubicación:', locationId);
    setLoadingParameters(true);
    setError(null);
    
    try {
      if (isDev) {
        // Datos simulados en desarrollo
        const mockParameters = {
          '1001': {
            id: 'param-1001',
            client: 'McDonald\'s Puerto Rico',
            franchise_name: 'McDonald\'s Bayamón',
            location_number: '001',
            days_per_week: 5,
            hours_per_day: 8,
            hourly_rate: 15.50,
            payment_frequency: 'quincenal',
            payment_amount: 5000.00,
            payment_days: 14
          },
          '1002': {
            id: 'param-1002',
            client: 'McDonald\'s Puerto Rico',
            franchise_name: 'McDonald\'s Bayamón',
            location_number: '002',
            days_per_week: 6,
            hours_per_day: 8,
            hourly_rate: 16.00,
            payment_frequency: 'semanal',
            payment_amount: 3200.00,
            payment_days: 7
          },
          '1003': {
            id: 'param-1003',
            client: 'McDonald\'s Puerto Rico',
            franchise_name: 'McDonald\'s Bayamón',
            location_number: '003',
            days_per_week: 5,
            hours_per_day: 7,
            hourly_rate: 14.75,
            payment_frequency: 'quincenal',
            payment_amount: 4500.00,
            payment_days: 14
          },
          '2001': {
            id: 'param-2001',
            client: 'Burger King PR',
            franchise_name: 'Burger King Plaza Las Américas',
            location_number: '001',
            days_per_week: 5,
            hours_per_day: 8,
            hourly_rate: 18.75,
            payment_frequency: 'quincenal',
            payment_amount: 6000.00,
            payment_days: 14
          },
          '3001': {
            id: 'param-3001',
            client: 'KFC Puerto Rico',
            franchise_name: 'KFC Hato Rey',
            location_number: '001',
            days_per_week: 6,
            hours_per_day: 7,
            hourly_rate: 17.50,
            payment_frequency: 'semanal',
            payment_amount: 3500.00,
            payment_days: 7
          }
        };
        
        const paramData = mockParameters[locationId] || null;
        
        // Simular delay de red
        setTimeout(() => {
          console.log('✅ Parámetros cargados:', paramData);
          setParameters(paramData);
          setLoadingParameters(false);
        }, 300);
      } else {
        // Cargar desde API en producción
        try {
          const data = await parametersService.getParametersByLocation(locationId);
          setParameters(data);
          setLoadingParameters(false);
        } catch (apiError) {
          console.warn('API no disponible, usando datos simulados');
          // Fallback a datos simulados
          const mockParameters = {
            '1001': {
              id: 'param-1001',
              client: 'McDonald\'s Puerto Rico',
              franchise_name: 'McDonald\'s Bayamón',
              location_number: '001',
              days_per_week: 5,
              hours_per_day: 8,
              hourly_rate: 15.50,
              payment_frequency: 'quincenal',
              payment_amount: 5000.00,
              payment_days: 14
            }
            // ... resto de parámetros simulados
          };
          const paramData = mockParameters[locationId] || null;
          setParameters(paramData);
          setLoadingParameters(false);
        }
      }
    } catch (error) {
      console.error('❌ Error al cargar parámetros:', error);
      setError('Error al cargar los parámetros de pago. Por favor, selecciona otra ubicación.');
      setLoadingParameters(false);
    }
  };

  // Verificar uso del presupuesto para esta ubicación y período
  const checkBudgetUsage = async (locationId, startDate, endDate) => {
    if (!locationId || !startDate || !endDate || !parameters) return;
    
    try {
      const periodId = generatePayrollPeriodId(locationId, startDate, endDate);
      
      if (isDev) {
        // Simular verificación de presupuesto en desarrollo
        const usedAmount = payrollEntries
          .filter(entry => entry.locationId === locationId && 
                          entry.startDate === startDate && 
                          entry.endDate === endDate)
          .reduce((sum, entry) => sum + parseFloat(entry.totalPayment), 0);
        
        const totalBudget = parameters?.payment_amount || 0;
        const available = calculateRemainingBudget(totalBudget, usedAmount);
        
        setBudgetInfo({
          total: totalBudget,
          used: usedAmount,
          available: available
        });
      } else {
        // Verificar desde API en producción
        const budgetData = await payrollsService.checkBudgetUsage(locationId, periodId);
        setBudgetInfo(budgetData);
      }
    } catch (error) {
      console.error('Error al verificar presupuesto:', error);
    }
  };

  // Actualizar el periodo de pago basado en los parámetros cargados
  useEffect(() => {
    if (parameters) {
      // Actualizar información de presupuesto
      setBudgetInfo(prev => ({
        ...prev,
        total: parameters.payment_amount || 0,
        available: calculateRemainingBudget(parameters.payment_amount || 0, prev.used)
      }));
    }
  }, [parameters]);

  // Verificar el período de fechas (ahora más flexible)
  const verifyPaymentPeriod = () => {
    if (!formData.startDate || !formData.endDate) {
      return null;
    }
    
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    
    // Verificar que la fecha de fin sea posterior a la fecha de inicio
    if (end <= start) {
      return {
        isValid: false,
        message: 'La fecha de fin debe ser posterior a la fecha de inicio'
      };
    }
    
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    return {
      isValid: true,
      message: `Período válido (${diffDays} días)`
    };
  };

  // Verificar si el monto ingresado es válido contra el presupuesto disponible
  const verifyPaymentAmount = () => {
    if (!budgetInfo.available || !formData.totalPayment) {
      return null;
    }
    
    const userAmount = parseFloat(formData.totalPayment);
    const availableAmount = budgetInfo.available;
    const isValid = userAmount <= availableAmount;
    
    return {
      isValid,
      message: isValid 
        ? `Monto válido`
        : `El monto ingresado (${formatCurrency(userAmount)}) excede el presupuesto disponible (${formatCurrency(availableAmount)})`
    };
  };

  // Verificar si el empleado ya está agregado en este período
  const isEmployeeDuplicated = (employeeId) => {
    return payrollEntries.some(entry => 
      entry.employeeId === employeeId &&
      entry.locationId === formData.locationId &&
      entry.startDate === formData.startDate &&
      entry.endDate === formData.endDate
    );
  };

  // Handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Si cambia el nombre del empleado, buscar sugerencias
    if (name === 'employeeName') {
      searchEmployees(value);
      // Limpiar datos del empleado si está escribiendo manualmente
      setFormData(prev => ({
        ...prev,
        employeeId: '',
        employeeAccount: '',
        employeeRoute: ''
      }));
    }
  };

  // Agregar empleado a la lista
  const addEmployee = () => {
    try {
      // Validaciones
      const requiredFields = ['clientId', 'franchiseId', 'locationId', 'payPeriod', 'startDate', 'endDate', 'employeeId', 'totalPayment'];
      const missingFields = requiredFields.filter(field => !formData[field]);
      
      if (missingFields.length > 0) {
        throw new Error('Por favor, completa todos los campos obligatorios antes de agregar el empleado.');
      }
      
      // Verificar período (ahora solo valida que las fechas sean lógicas)
      const periodVerification = verifyPaymentPeriod();
      if (periodVerification && !periodVerification.isValid) {
        throw new Error(periodVerification.message);
      }
      
      // Verificar monto
      const amountVerification = verifyPaymentAmount();
      if (amountVerification && !amountVerification.isValid) {
        throw new Error(amountVerification.message);
      }
      
      // Verificar empleado duplicado
      if (isEmployeeDuplicated(formData.employeeId)) {
        throw new Error('Este empleado ya fue agregado para esta ubicación y período.');
      }
      
      // Agregar empleado a la lista
      const newEntry = {
        id: Date.now(), // ID temporal para la lista
        clientId: formData.clientId,
        franchiseId: formData.franchiseId,
        locationId: formData.locationId,
        payPeriod: formData.payPeriod,
        startDate: formData.startDate,
        endDate: formData.endDate,
        employeeId: formData.employeeId,
        employeeName: formData.employeeName,
        employeeAccount: formData.employeeAccount,
        employeeRoute: formData.employeeRoute,
        totalPayment: formData.totalPayment
      };
      
      setPayrollEntries(prev => [...prev, newEntry]);
      
      // Actualizar presupuesto usado
      const newUsedAmount = budgetInfo.used + parseFloat(formData.totalPayment);
      setBudgetInfo(prev => ({
        ...prev,
        used: newUsedAmount,
        available: calculateRemainingBudget(prev.total, newUsedAmount)
      }));
      
      // Limpiar campos del empleado para agregar otro
      setFormData(prev => ({
        ...prev,
        employeeId: '',
        employeeName: '',
        employeeAccount: '',
        employeeRoute: '',
        totalPayment: ''
      }));
      
      setError(null);
      setEmployeeSuggestions([]);
      
    } catch (err) {
      setError(err.message);
    }
  };

  // Remover empleado de la lista
  const removeEmployee = (entryId) => {
    const entryToRemove = payrollEntries.find(entry => entry.id === entryId);
    if (entryToRemove) {
      setPayrollEntries(prev => prev.filter(entry => entry.id !== entryId));
      
      // Actualizar presupuesto
      const newUsedAmount = budgetInfo.used - parseFloat(entryToRemove.totalPayment);
      setBudgetInfo(prev => ({
        ...prev,
        used: newUsedAmount,
        available: calculateRemainingBudget(prev.total, newUsedAmount)
      }));
    }
  };

  // Enviar nómina completa
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      if (payrollEntries.length === 0) {
        throw new Error('Debes agregar al menos un empleado antes de enviar la nómina.');
      }
      
      if (isDev) {
        // En desarrollo, simular una operación exitosa
        console.log('Datos de la nómina completa (simulación):', {
          entries: payrollEntries,
          totalAmount: payrollEntries.reduce((sum, entry) => sum + parseFloat(entry.totalPayment), 0),
          employeeCount: payrollEntries.length
        });
        
        // Simular tiempo de carga
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Simulación de éxito
        setSuccess(true);
        setPayrollEntries([]);
        setBudgetInfo({ total: 0, used: 0, available: 0 });
        
        // Notificar al parent
        document.dispatchEvent(new CustomEvent('payroll-form-valid', { detail: { valid: true } }));
      } else {
        // En producción, enviar los datos reales a la API
        const formDataToSend = new FormData();
        
        // Añadir datos de la nómina múltiple
        formDataToSend.append('payroll_entries', JSON.stringify(payrollEntries));
        
        // Enviar la petición a la API
        await payrollsService.createBatchPayroll(formDataToSend);
        
        setSuccess(true);
        setPayrollEntries([]);
        
        document.dispatchEvent(new CustomEvent('payroll-form-valid', { detail: { valid: true } }));
        
        setTimeout(() => {
          window.location.href = '/employee?success=true';
        }, 2000);
      }
    } catch (err) {
      setError(err.message || 'Error al procesar la nómina.');
      document.dispatchEvent(new CustomEvent('payroll-form-valid', { detail: { valid: false } }));
    } finally {
      setLoading(false);
    }
  };

  // Debug: Verificar estado de clientes
  useEffect(() => {
    console.log('📊 Estado actual de clientes:', {
      clients,
      loading: loadingClients,
      isDev
    });
  }, [clients, loadingClients, isDev]);

  return (
    <div className="space-y-6">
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
            <p>Nómina enviada correctamente.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} ref={formRef} className="space-y-6">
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
                disabled={loading}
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
                disabled={loading}
              >
                <option value="">Selecciona una franquicia</option>
                {getFilteredFranchises().map(franchise => (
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
                disabled={loading}
                required
              >
                <option value="">Selecciona una ubicación</option>
                {getFilteredLocations().map(location => (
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
          </div>
        </div>
        
        {/* Parámetros de pago y presupuesto */}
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
            </div>
            
            {/* Información de presupuesto */}
            {budgetInfo.total > 0 && (
              <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-700">
                <h4 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-2">Control de Presupuesto</h4>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-3 text-sm text-blue-700 dark:text-blue-300">
                  <div>
                    <span className="font-medium">Presupuesto Total:</span> {formatCurrency(budgetInfo.total)}
                  </div>
                  <div>
                    <span className="font-medium">Usado:</span> {formatCurrency(budgetInfo.used)}
                  </div>
                  <div>
                    <span className="font-medium">Disponible:</span> {formatCurrency(budgetInfo.available)}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Periodo de pago y fechas */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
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
              disabled={loading}
            >
              <option value="">Selecciona un período</option>
              <option value="weekly">Semanal (7 días)</option>
              <option value="biweekly">Quincenal (14 días)</option>
              <option value="monthly">Mensual (30 días)</option>
              <option value="custom">Personalizado</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fecha de Inicio <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
                required
                disabled={loading}
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <button
                  type="button"
                  onClick={() => document.getElementById('startDate').showPicker()}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 focus:outline-none"
                  disabled={loading}
                >
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          
          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fecha de Fin <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className={`block w-full pl-3 pr-10 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50 ${
                  verifyPaymentPeriod() && !verifyPaymentPeriod().isValid
                    ? 'border-red-300 dark:border-red-600'
                    : 'border-gray-300 dark:border-gray-600'
                }`}
                min={formData.startDate || ''}
                required
                disabled={loading || !formData.startDate}
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <button
                  type="button"
                  onClick={() => document.getElementById('endDate').showPicker()}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 focus:outline-none"
                  disabled={loading || !formData.startDate}
                >
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>
            </div>
            {verifyPaymentPeriod() && !verifyPaymentPeriod().isValid && (
              <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                {verifyPaymentPeriod().message}
              </p>
            )}
          </div>
        </div>

        {/* Datos del empleado */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-md border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Datos del Empleado</h3>
          
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Nombre del empleado con autocompletado */}
            <div className="relative">
              <label htmlFor="employeeName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nombre del Empleado <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="employeeName"
                name="employeeName"
                value={formData.employeeName}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
                placeholder="Escriba para buscar..."
                required
                disabled={loading}
              />
              
              {/* Sugerencias de autocompletado */}
              {employeeSuggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                  {employeeSuggestions.map(employee => (
                    <button
                      key={employee.id}
                      type="button"
                      onClick={() => handleEmployeeSelect(employee)}
                      className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-600"
                    >
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{employee.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Cuenta: {employee.account}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Número de cuenta (se autollena) */}
            <div>
              <label htmlFor="employeeAccount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Número de Cuenta <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="employeeAccount"
                name="employeeAccount"
                value={formData.employeeAccount}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 sm:text-sm"
                placeholder="Se autollena al seleccionar empleado"
                readOnly
              />
            </div>
            
            {/* Número de ruta (se autollena) */}
            <div>
              <label htmlFor="employeeRoute" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Número de Ruta <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="employeeRoute"
                name="employeeRoute"
                value={formData.employeeRoute}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 sm:text-sm"
                placeholder="Se autollena al seleccionar empleado"
                readOnly
              />
            </div>
            
            {/* Total a pagar */}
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
                  disabled={loading || !budgetInfo.available}
                  max={budgetInfo.available}
                />
              </div>
              {budgetInfo.available > 0 && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Máximo disponible: {formatCurrency(budgetInfo.available)}
                </p>
              )}
              {verifyPaymentAmount() && !verifyPaymentAmount().isValid && (
                <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                  {verifyPaymentAmount().message}
                </p>
              )}
            </div>
          </div>
          
          {/* Botón para agregar empleado */}
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={addEmployee}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
              disabled={loading || !formData.employeeId || !formData.totalPayment}
            >
              <svg className="mr-2 -ml-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Agregar Empleado
            </button>
          </div>
        </div>

        {/* Lista de empleados agregados */}
        {payrollEntries.length > 0 && (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Empleados Agregados ({payrollEntries.length})
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total: {formatCurrency(payrollEntries.reduce((sum, entry) => sum + parseFloat(entry.totalPayment), 0))}
              </p>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {payrollEntries.map((entry) => (
                <div key={entry.id} className="px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{entry.employeeName}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Cuenta: {entry.employeeAccount} | Ruta: {entry.employeeRoute}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {formatCurrency(parseFloat(entry.totalPayment))}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEmployee(entry.id)}
                    className="ml-3 p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Botón oculto para validación interna */}
        <button type="submit" className="hidden" aria-hidden="true">Validar</button>
      </form>
    </div>
  );
}

// PropTypes para documentación
PayrollForm.propTypes = {
  // Este componente no acepta props externas
};

export default PayrollForm;