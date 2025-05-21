// src/scripts/parameterUtils.js
/**
 * Utilidades para el manejo de parámetros de pago
 * Centraliza funciones comunes usadas en múltiples componentes
 */

/**
 * Calcula el pago total según la periodicidad, días, horas y tarifa
 * @param {number|string} days - Días por semana
 * @param {number|string} hours - Horas por día
 * @param {number|string} rate - Tarifa por hora
 * @param {string} frequency - Periodicidad (semanal, quincenal, mensual)
 * @returns {string} - Pago total con dos decimales
 */
export const calculateTotalPayment = (days, hours, rate, frequency = 'quincenal') => {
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
  
  /**
   * Valida los campos de un parámetro
   * @param {Object} parameterData - Datos del parámetro a validar
   * @returns {Object} - Resultado de validación { isValid: boolean, errors: Object }
   */
  export const validateParameter = (parameterData) => {
    const errors = {};
    
    // Validar cliente
    if (!parameterData.client || parameterData.client.trim() === '') {
      errors.client = 'El cliente es requerido';
    }
    
    // Validar nombre de franquicia/locación
    if (!parameterData.franchise_name && !parameterData.franchiseName) {
      errors.franchiseName = 'El nombre de locación es requerido';
    }
    
    // Validar número de locación
    if (!parameterData.location_number && !parameterData.locationNumber) {
      errors.locationNumber = 'El número de locación es requerido';
    }
    
    // Validar días por semana
    const daysPerWeek = parseFloat(parameterData.days_per_week || parameterData.daysPerWeek);
    if (isNaN(daysPerWeek) || daysPerWeek <= 0 || daysPerWeek > 7) {
      errors.daysPerWeek = 'Los días por semana deben ser un número entre 1 y 7';
    }
    
    // Validar horas por día
    const hoursPerDay = parseFloat(parameterData.hours_per_day || parameterData.hoursPerDay);
    if (isNaN(hoursPerDay) || hoursPerDay <= 0 || hoursPerDay > 24) {
      errors.hoursPerDay = 'Las horas por día deben ser un número entre 1 y 24';
    }
    
    // Validar tarifa por hora
    const hourlyRate = parseFloat(parameterData.hourly_rate || parameterData.hourlyRate);
    if (isNaN(hourlyRate) || hourlyRate < 0) {
      errors.hourlyRate = 'La tarifa por hora debe ser un número mayor o igual a 0';
    }
    
    // Validar periodicidad
    const validFrequencies = ['semanal', 'quincenal', 'mensual'];
    const frequency = parameterData.payment_frequency || parameterData.paymentFrequency;
    if (!frequency || !validFrequencies.includes(frequency)) {
      errors.paymentFrequency = 'La periodicidad debe ser semanal, quincenal o mensual';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };
  
  /**
   * Formatea un parámetro para envío a la API
   * @param {Object} formData - Datos del formulario
   * @returns {Object} - Datos formateados para la API
   */
  export const formatParameterForApi = (formData) => {
    return {
      client: formData.client,
      franchise_name: formData.franchiseName,
      location_number: formData.locationNumber,
      days_per_week: parseFloat(formData.daysPerWeek),
      hours_per_day: parseFloat(formData.hoursPerDay),
      hourly_rate: parseFloat(formData.hourlyRate),
      payment_frequency: formData.paymentFrequency,
      total_payment: parseFloat(formData.totalPayment)
    };
  };
  
  /**
   * Formatea un parámetro de la API para usarlo en el formulario
   * @param {Object} apiData - Datos de la API
   * @returns {Object} - Datos formateados para el formulario
   */
  export const formatParameterFromApi = (apiData) => {
    return {
      id: apiData.id,
      client: apiData.client || '',
      franchiseName: apiData.franchise_name || '',
      locationNumber: apiData.location_number || '',
      daysPerWeek: apiData.days_per_week?.toString() || '',
      hoursPerDay: apiData.hours_per_day?.toString() || '',
      hourlyRate: apiData.hourly_rate?.toString() || '',
      paymentFrequency: apiData.payment_frequency || 'quincenal',
      totalPayment: apiData.total_payment?.toString() || '0.00'
    };
  };
  
  /**
   * Determina si estamos en un entorno de desarrollo
   * @returns {boolean} - True si estamos en desarrollo, False en producción
   */
  export const isDevelopmentEnvironment = () => {
    return typeof window !== 'undefined' && 
           (window.location.hostname === 'localhost' || 
            window.location.hostname === '127.0.0.1');
  };
  
  export default {
    calculateTotalPayment,
    validateParameter,
    formatParameterForApi,
    formatParameterFromApi,
    isDevelopmentEnvironment
  };