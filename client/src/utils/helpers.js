// Toast utility functions for better UX
let toastId = 0;

const createToast = (message, type, duration = 4000) => {
  const id = toastId++;
  
  // Create toast element
  const toast = document.createElement('div');
  toast.id = `toast-${id}`;
  toast.className = `fixed top-4 right-4 z-50 max-w-sm p-4 rounded-lg shadow-lg transform transition-all duration-300 ease-in-out translate-x-full opacity-0`;
  
  // Add type-specific styles
  const typeStyles = {
    success: 'bg-success-500 text-white',
    error: 'bg-danger-500 text-white',
    warning: 'bg-warning-500 text-white',
    info: 'bg-primary-500 text-white',
  };
  
  toast.className += ` ${typeStyles[type] || typeStyles.info}`;
  
  // Add message
  toast.innerHTML = `
    <div class="flex items-center justify-between">
      <span class="text-sm font-medium">${message}</span>
      <button onclick="document.getElementById('toast-${id}').remove()" class="ml-3 text-white hover:text-gray-200">
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
        </svg>
      </button>
    </div>
  `;
  
  // Add to body
  document.body.appendChild(toast);
  
  // Animate in
  requestAnimationFrame(() => {
    toast.classList.remove('translate-x-full', 'opacity-0');
    toast.classList.add('translate-x-0', 'opacity-100');
  });
  
  // Auto remove
  setTimeout(() => {
    if (document.getElementById(`toast-${id}`)) {
      toast.classList.add('translate-x-full', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }
  }, duration);
  
  return id;
};

export const toast = {
  success: (message, duration) => createToast(message, 'success', duration),
  error: (message, duration) => createToast(message, 'error', duration),
  warning: (message, duration) => createToast(message, 'warning', duration),
  info: (message, duration) => createToast(message, 'info', duration),
};

// Utility functions for data formatting
export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatPercentage = (value) => {
  if (value === null || value === undefined) return 'N/A';
  return `${Number(value).toFixed(2)}%`;
};

export const formatCGPA = (value) => {
  if (value === null || value === undefined) return 'N/A';
  return Number(value).toFixed(2);
};

export const formatPhone = (phone) => {
  if (!phone) return 'N/A';
  // Format Indian mobile number
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
};

// Validation utilities
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone);
};

export const validateRollNumber = (rollNumber) => {
  const rollNumberRegex = /^[A-Z0-9]+$/;
  return rollNumberRegex.test(rollNumber);
};

export const validateCGPA = (cgpa) => {
  const value = Number(cgpa);
  return !isNaN(value) && value >= 0 && value <= 10;
};

export const validatePercentage = (percentage) => {
  const value = Number(percentage);
  return !isNaN(value) && value >= 0 && value <= 100;
};

// File utilities
export const validateExcelFile = (file) => {
  if (!file) return { valid: false, error: 'No file selected' };
  
  const allowedTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel'
  ];
  
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Please select a valid Excel file (.xlsx or .xls)' };
  }
  
  // Check file size (max 10MB)
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 10MB' };
  }
  
  return { valid: true };
};

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Utility for merging class names
export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

// Search and filter utilities
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const highlightSearchTerm = (text, searchTerm) => {
  if (!searchTerm || !text) return text;
  
  const regex = new RegExp(`(${searchTerm})`, 'gi');
  return text.replace(regex, '<mark class="bg-yellow-200 px-1 rounded">$1</mark>');
};

// Constants for the application
export const GENDER_OPTIONS = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' }
];

export const ADMISSION_MODE_OPTIONS = [
  { value: 'Merit', label: 'Merit' },
  { value: 'Management', label: 'Management' },
  { value: 'Sports', label: 'Sports' },
  { value: 'NRI', label: 'NRI' },
  { value: 'Other', label: 'Other' }
];

export const PLACEMENT_STATUS_OPTIONS = [
  { value: 'Placed', label: 'Placed' },
  { value: 'Unplaced', label: 'Unplaced' },
  { value: 'Not Eligible', label: 'Not Eligible' },
  { value: 'Higher Studies', label: 'Higher Studies' }
];

export const ACADEMIC_YEAR_OPTIONS = [
  { value: '2024-25', label: '2024-25' },
  { value: '2023-24', label: '2023-24' },
  { value: '2022-23', label: '2022-23' },
  { value: '2021-22', label: '2021-22' }
];

export const COURSE_OPTIONS = [
  { value: 'B.Tech', label: 'B.Tech' },
  { value: 'M.Tech', label: 'M.Tech' },
  { value: 'MBA', label: 'MBA' },
  { value: 'MCA', label: 'MCA' }
];

export const DEPARTMENT_OPTIONS = [
  { value: 'Computer Science', label: 'Computer Science' },
  { value: 'Information Technology', label: 'Information Technology' },
  { value: 'Electronics and Communication', label: 'Electronics and Communication' },
  { value: 'Electrical Engineering', label: 'Electrical Engineering' },
  { value: 'Mechanical Engineering', label: 'Mechanical Engineering' },
  { value: 'Civil Engineering', label: 'Civil Engineering' }
];
