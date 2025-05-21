import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { parametersService } from '../../../services/api';

/**
 * Componente Modal para cargar archivos de parámetros
 * Adaptado para integración con API y soporte para entorno de producción
 */
function FileUploadModal({ isOpen: externalIsOpen, onClose: externalOnClose }) {
  // Estado local
  const [isOpen, setIsOpen] = useState(externalIsOpen || false);
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDev, setIsDev] = useState(true);
  
  // Referencias
  const fileInputRef = useRef(null);
  const modalRef = useRef(null);

  // Detectar entorno al montar el componente
  useEffect(() => {
    const checkIsDev = () => {
      return typeof window !== 'undefined' && window.location.hostname === 'localhost';
    };
    setIsDev(checkIsDev());
  }, []);

  // Efecto para escuchar el evento personalizado para abrir el modal
  useEffect(() => {
    const handleOpenModal = () => {
      setIsOpen(true);
      // Resetear el estado al abrir
      setFile(null);
      setUploadProgress(0);
      setMessage({ type: '', text: '' });
    };

    // Escuchar evento para abrir modal de carga de archivos
    document.addEventListener('open-file-upload-modal', handleOpenModal);
    // Mantener compatibilidad con el nombre anterior del evento
    document.addEventListener('open-upload-modal', handleOpenModal);

    // Limpieza al desmontar el componente
    return () => {
      document.removeEventListener('open-file-upload-modal', handleOpenModal);
      document.removeEventListener('open-upload-modal', handleOpenModal);
    };
  }, []);

  // Efecto para actualizar estado cuando cambian las props
  useEffect(() => {
    if (externalIsOpen !== undefined) {
      setIsOpen(externalIsOpen);
    }
  }, [externalIsOpen]);

  // Manejadores de eventos
  const handleClose = () => {
    setIsOpen(false);
    if (externalOnClose) {
      externalOnClose();
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  // Validación y selección de archivos
  const handleFileSelection = (selectedFile) => {
    // Validar tipo de archivo
    const allowedTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ];
    
    if (!allowedTypes.includes(selectedFile.type)) {
      setMessage({
        type: 'error',
        text: 'Tipo de archivo no válido. Por favor, seleccione un archivo CSV, XLS o XLSX.'
      });
      return;
    }
    
    // Validar tamaño de archivo (10MB máximo)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setMessage({
        type: 'error',
        text: 'El archivo es demasiado grande. El tamaño máximo permitido es 10MB.'
      });
      return;
    }
    
    setFile(selectedFile);
    setMessage({ type: '', text: '' });
  };

  // Procesamiento de carga
  const handleUpload = async () => {
    if (!file) {
      setMessage({
        type: 'error',
        text: 'Por favor, seleccione un archivo para cargar.'
      });
      return;
    }
    
    setUploading(true);
    setUploadProgress(0);
    setMessage({ type: '', text: '' });
    
    try {
      // En desarrollo, simular carga
      if (isDev) {
        await simulateFileUpload();
        setMessage({
          type: 'success',
          text: 'Archivo cargado exitosamente. Los parámetros han sido importados.'
        });
      } else {
        // En producción, usar API real
        const formData = new FormData();
        formData.append('file', file);
        
        // Mostrar progreso inicial
        setUploadProgress(10);
        
        // Llamar a la API para cargar el archivo
        const result = await parametersService.uploadParametersFile(formData);
        
        // Mostrar progreso completo
        setUploadProgress(100);
        
        // Mostrar mensaje de éxito con detalles
        setMessage({
          type: 'success',
          text: `Archivo procesado exitosamente. ${result.inserted || 0} parámetros importados, ${result.updated || 0} actualizados.`
        });
        
        // Recargar la página después de un tiempo para mostrar los nuevos parámetros
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      }
      
      // Resetear el formulario después de un tiempo
      setTimeout(() => {
        setFile(null);
        setUploadProgress(0);
      }, 3000);
    } catch (error) {
      console.error('Error al cargar el archivo:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Error al cargar el archivo. Por favor, inténtelo de nuevo.'
      });
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };
  
  // Función para simular la carga del archivo con progreso (solo para desarrollo)
  const simulateFileUpload = () => {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 5;
        setUploadProgress(progress);
        
        if (progress >= 100) {
          clearInterval(interval);
          resolve();
        }
      }, 100);
    });
  };

  // Renderizado condicional - solo mostrar si el modal está abierto
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity duration-300"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl transform transition-all duration-300 scale-100 opacity-100"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 
              id="modal-title"
              className="text-xl font-semibold text-gray-900 dark:text-white"
            >
              Cargar Parámetros desde Archivo
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
              aria-label="Cerrar"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Mensaje de éxito o error */}
          {message.text && (
            <div 
              className={`p-4 mb-6 rounded-md ${
                message.type === 'success' 
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300' 
                  : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300'
              }`}
              role="alert"
            >
              {message.text}
            </div>
          )}
          
          {/* Área de carga de archivos */}
          <div
            className={`p-6 border-2 border-dashed rounded-lg ${
              dragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' : 'border-gray-300 dark:border-gray-600'
            } ${file ? 'bg-gray-50 dark:bg-gray-700/30' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="text-center">
              {!file ? (
                <>
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="mt-4 flex text-sm text-gray-600 dark:text-gray-400 justify-center">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer bg-white dark:bg-gray-700 rounded-md font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 focus-within:outline-none"
                    >
                      <span>Seleccionar archivo</span>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        className="sr-only"
                        accept=".csv,.xls,.xlsx"
                        onChange={handleFileChange}
                        ref={fileInputRef}
                      />
                    </label>
                    <p className="pl-1">o arrastrar y soltar</p>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    CSV, XLS o XLSX hasta 10MB
                  </p>
                </>
              ) : (
                <div className="py-4">
                  <div className="flex items-center justify-center mb-4">
                    <svg className="h-8 w-8 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-lg font-medium text-gray-900 dark:text-white">
                      {file.name}
                    </span>
                  </div>
                  
                  {uploading && (
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-4">
                      <div 
                        className="bg-blue-600 dark:bg-blue-500 h-2.5 rounded-full transition-all duration-300" 
                        style={{ width: `${uploadProgress}%` }}
                        role="progressbar"
                        aria-valuenow={uploadProgress}
                        aria-valuemin="0"
                        aria-valuemax="100"
                      ></div>
                    </div>
                  )}
                  
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        setMessage({ type: '', text: '' });
                      }}
                      className="mr-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Cambiar archivo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Información sobre el formato esperado */}
          <div className="mt-6">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">
              Formato esperado del archivo
            </h3>
            <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              <p>El archivo debe tener las siguientes columnas:</p>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li>Cliente</li>
                <li>Nombre de Locación</li>
                <li>Número de Locación</li>
                <li>Días por Semana</li>
                <li>Horas por Día</li>
                <li>Pago por Hora</li>
                <li>Periodicidad (opcional, valor por defecto: "quincenal")</li>
              </ul>
            </div>
            
            <div className="mt-4">
              <a
                href="/templates/parametros-plantilla.xlsx"
                className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
                download
              >
                Descargar plantilla
              </a>
            </div>
          </div>
          
          {/* Botones de acción */}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleUpload}
              disabled={!file || uploading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 dark:bg-blue-500 border border-transparent rounded-md hover:bg-blue-700 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Procesando...' : 'Procesar Archivo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Tipos de propiedades bien definidos
FileUploadModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func
};

// Valores predeterminados
FileUploadModal.defaultProps = {
  isOpen: undefined,
  onClose: undefined
};

export default FileUploadModal;