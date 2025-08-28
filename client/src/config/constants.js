// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  ENDPOINTS: {
    STUDENTS: '/students',
    HEALTH: '/health',
    UPLOAD: '/students/upload',
    TEMPLATE: '/students/template',
    BULK_UPDATE: '/students/bulk-update',
    STATS: '/students/stats',
    SEARCH: '/students/search'
  }
};

// Student status mapping
export const STUDENT_STATUS = {
  ELIGIBLE: 'Eligible',
  NOT_ELIGIBLE: 'Not_Eligible',
  PLACED: 'Placed',
  HIGHER_STUDIES: 'Higher_Studies',
  ENTREPRENEUR: 'Entrepreneur'
};

// Gender options
export const GENDER_OPTIONS = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' }
];

// Course options (you can extend this based on your actual courses)
export const COURSE_OPTIONS = [
  { value: 'B.Tech', label: 'B.Tech' },
  { value: 'M.Tech', label: 'M.Tech' },
  { value: 'MBA', label: 'MBA' },
  { value: 'MCA', label: 'MCA' },
  { value: 'B.Sc', label: 'B.Sc' },
  { value: 'M.Sc', label: 'M.Sc' }
];

// Department options
export const DEPARTMENT_OPTIONS = [
  { value: 'Computer Science', label: 'Computer Science' },
  { value: 'Information Technology', label: 'Information Technology' },
  { value: 'Electronics and Communication', label: 'Electronics and Communication' },
  { value: 'Electrical and Electronics', label: 'Electrical and Electronics' },
  { value: 'Mechanical', label: 'Mechanical' },
  { value: 'Civil', label: 'Civil' },
  { value: 'Chemical', label: 'Chemical' },
  { value: 'Biotechnology', label: 'Biotechnology' }
];

// Status badge colors
export const STATUS_COLORS = {
  [STUDENT_STATUS.ELIGIBLE]: 'badge-success',
  [STUDENT_STATUS.NOT_ELIGIBLE]: 'badge-danger',
  [STUDENT_STATUS.PLACED]: 'badge-success',
  [STUDENT_STATUS.HIGHER_STUDIES]: 'badge-secondary',
  [STUDENT_STATUS.ENTREPRENEUR]: 'badge-warning'
};

// Admission mode options
export const ADMISSION_MODE_OPTIONS = [
  { value: 'Merit', label: 'Merit' },
  { value: 'Management', label: 'Management' },
  { value: 'Sports', label: 'Sports' },
  { value: 'NRI', label: 'NRI' },
  { value: 'Other', label: 'Other' }
];

// Academic year options (generate dynamically)
export const generateAcademicYears = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let i = currentYear - 10; i <= currentYear + 5; i++) {
    years.push({
      value: `${i}-${i + 1}`,
      label: `${i}-${i + 1}`
    });
  }
  return years;
};

// Form validation patterns
export const VALIDATION_PATTERNS = {
  ROLL_NUMBER: /^[A-Z0-9]+$/,
  MOBILE: /^[6-9]\d{9}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  AADHAR: /^\d{12}$/,
  PAN: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
};

// Default pagination
export const DEFAULT_PAGINATION = {
  page: 1,
  limit: 50
};
