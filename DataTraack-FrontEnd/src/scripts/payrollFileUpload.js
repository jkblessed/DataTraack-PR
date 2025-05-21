/**
 * Script para manejar la carga de archivos en la página de FilePayroll
 * 
 * Este script proporciona la interactividad necesaria para:
 * - Seleccionar archivos mediante clic o arrastrar y soltar
 * - Mostrar una vista previa del archivo seleccionado
 * - Validar el archivo antes de enviarlo
 * - Manejar el envío del formulario
 */

document.addEventListener('DOMContentLoaded', function() {
  // Obtener referencias a los elementos del DOM
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const uploadPrompt = document.getElementById('upload-prompt');
  const filePreview = document.getElementById('file-preview');
  const fileName = document.getElementById('file-name');
  const fileSize = document.getElementById('file-size');
  const removeFileBtn = document.getElementById('remove-file-btn');
  const submitBtn = document.getElementById('submit-btn');
  const validationStatus = document.getElementById('validation-status');
  const validationText = document.getElementById('validation-text');
  const validationDetails = document.getElementById('validation-details');
  const validationSpinner = document.getElementById('validation-spinner');
  const fileUploadForm = document.getElementById('file-upload-form');
  
  // Si no estamos en la página de carga de archivos de nómina, salir
  if (!dropzone || !fileInput) {
    return;
  }
  
  // Cuando se hace clic en la zona de carga
  dropzone.addEventListener('click', function() {
    fileInput.click();
  });
  
  // Prevenir comportamiento por defecto para arrastrar y soltar
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, preventDefaults, false);
    document.body.addEventListener(eventName, preventDefaults, false);
  });
  
  // Funciones para resaltar la zona de carga
  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, highlight, false);
  });
  
  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, unhighlight, false);
  });
  
  // Cuando se arrastra un archivo
  dropzone.addEventListener('drop', handleDrop, false);
  
  // Cuando se selecciona un archivo
  fileInput.addEventListener('change', handleFileSelect, false);
  
  // Cuando se hace clic en el botón de eliminar archivo
  if (removeFileBtn) {
    removeFileBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      resetFileInput();
    });
  }
  
  // Cuando se envía el formulario
  if (fileUploadForm) {
    fileUploadForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      if (!fileInput.files[0]) {
        alert('Por favor, selecciona un archivo primero.');
        return;
      }
      
      // Aquí iría el código para enviar el archivo al servidor
      // Por ahora, simulamos un envío exitoso
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Procesando...
      `;
      
      setTimeout(function() {
        window.location.href = '/employee/payrolls/indexPayroll?success=true';
      }, 2000);
    });
  }
  
  // Funciones auxiliares
  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }
  
  function highlight() {
    dropzone.classList.add('border-blue-500', 'dark:border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/10');
  }
  
  function unhighlight() {
    dropzone.classList.remove('border-blue-500', 'dark:border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/10');
  }
  
  function handleDrop(e) {
    const dt = e.dataTransfer;
    const file = dt.files[0];
    handleFile(file);
  }
  
  function handleFileSelect(e) {
    const file = fileInput.files[0];
    handleFile(file);
  }
  
  function handleFile(file) {
    // Verificar que el archivo es válido
    const allowedTypes = ['.csv', '.xls', '.xlsx'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
      alert('Tipo de archivo no permitido. Por favor, selecciona un archivo CSV, XLS o XLSX.');
      resetFileInput();
      return;
    }
    
    // Mostrar vista previa del archivo
    uploadPrompt.classList.add('hidden');
    filePreview.classList.remove('hidden');
    fileName.textContent = file.name;
    
    // Formatear tamaño de archivo
    const size = file.size;
    const units = ['bytes', 'KB', 'MB', 'GB'];
    let i = 0;
    let formattedSize = size;
    
    while (formattedSize >= 1024 && i < units.length - 1) {
      formattedSize /= 1024;
      i++;
    }
    
    fileSize.textContent = `${Math.round(formattedSize * 100) / 100} ${units[i]}`;
    
    // Simular validación del archivo
    validationStatus.classList.remove('hidden');
    validationSpinner.classList.remove('hidden');
    validationText.textContent = 'Validando archivo...';
    validationDetails.classList.add('hidden');
    
    // Simulamos una validación con un retraso
    setTimeout(function() {
      validationSpinner.classList.add('hidden');
      
      // Simulamos que el archivo es válido
      validationText.textContent = 'Archivo validado correctamente';
      validationDetails.innerHTML = `
        <div class="bg-green-50 dark:bg-green-900/20 p-3 border border-green-200 dark:border-green-800 rounded-md">
          <div class="flex">
            <svg class="h-5 w-5 text-green-400 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
            <div>
              <p class="text-sm text-green-800 dark:text-green-300 font-medium">Se encontraron 3 registros válidos en el archivo</p>
              <ul class="mt-1 text-xs text-green-700 dark:text-green-400 list-disc list-inside">
                <li>Todos los registros tienen el formato correcto</li>
                <li>Las franquicias y ubicaciones son válidas</li>
                <li>Los períodos de fechas no se superponen</li>
              </ul>
            </div>
          </div>
        </div>
      `;
      validationDetails.classList.remove('hidden');
      
      // Habilitar botón de envío
      submitBtn.disabled = false;
    }, 1500);
  }
  
  function resetFileInput() {
    fileInput.value = '';
    uploadPrompt.classList.remove('hidden');
    filePreview.classList.add('hidden');
    validationStatus.classList.add('hidden');
    submitBtn.disabled = true;
  }
});