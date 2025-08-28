import api from '../config/api';
import * as XLSX from 'xlsx';

class StudentAPI {
  // Create a new student
  static async createStudent(studentData) {
    const response = await api.post('/students', studentData);
    return response.data;
  }

  // Get students with filtering and pagination
  static async getStudents(params = {}) {
    const response = await api.get('/students');
    return response.data;
  }

  // Get student by roll number
  static async getStudentByRollNumber(rollNumber) {
    const response = await api.get(`/students/${rollNumber}`);
    return response.data;
  }

  // Update student
  static async updateStudent(rollNumber, studentData) {
    const response = await api.put(`/students/${rollNumber}`, studentData);
    return response.data;
  }

  // Delete student
  static async deleteStudent(rollNumber) {
    const response = await api.delete(`/students/${rollNumber}`);
    return response.data;
  }

  // Get student statistics
  static async getStudentStats(params = {}) {
    const response = await api.get('/students/stats', { params });
    return response.data;
  }

  // Advanced search
  static async searchStudents(searchCriteria) {
    const response = await api.post('/students/search', searchCriteria);
    return response.data;
  }

  // Download Excel template
  static async downloadTemplate() {
    const response = await api.get('/students/template', {
      responseType: 'blob',
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'student_template.xlsx');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return { success: true, message: 'Template downloaded successfully' };
  }

  // Upload Excel file
  static async uploadExcel(file, additionalData = {}, options = {}) {
    const formData = new FormData();
    formData.append('excelFile', file);
    
    // Add additional data (academicYear, course, department)
    Object.keys(additionalData).forEach(key => {
      if (additionalData[key]) {
        formData.append(key, additionalData[key]);
      }
    });
    
    // Add any additional options
    Object.keys(options).forEach(key => {
      if (key !== 'onProgress') {
        formData.append(key, options[key]);
      }
    });

    const response = await api.post('/students/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      // Track upload progress
      onUploadProgress: options.onProgress,
    });
    
    return response.data;
  }

  // Bulk update students from Excel
  static async bulkUpdateFromExcel(file, additionalData = {}, options = {}) {
    const formData = new FormData();
    formData.append('excelFile', file);
    
    // Add additional data (academicYear, course, department)
    Object.keys(additionalData).forEach(key => {
      if (additionalData[key]) {
        formData.append(key, additionalData[key]);
      }
    });
    
    console.log(formData);
    
    const response = await api.put('/students/bulk-update', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: options.onProgress,
    });
    
    return response.data;
  }

  // Export students to Excel
  static async exportToExcel(params = {}) {
    const response = await api.get('/students/export', {
      params,
      responseType: 'blob',
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `students_export_${timestamp}.xlsx`);
    
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return { success: true, message: 'Data exported successfully' };
  }

  // Get validation errors
  static async validateExcelData(file) {
    const formData = new FormData();
    formData.append('excelFile', file);
    
    const response = await api.post('/students/validate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  // Preview Excel file content on client-side
  static async previewExcelFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          
          // Get the first sheet
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          
          // Convert to JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
            header: 1,
            defval: '',
            raw: false 
          });
          
          if (jsonData.length < 2) {
            throw new Error('Excel file must contain at least a header row and one data row');
          }
          
          const headers = jsonData[0];
          const dataRows = jsonData.slice(1);
          
          // Process each row to match expected format
          const processedData = dataRows.map((row, index) => {
            const studentData = {};
            
            headers.forEach((header, headerIndex) => {
              const value = row[headerIndex];
              const fieldName = this.getFieldMapping(header);
              
              if (fieldName && value !== null && value !== undefined && value !== '') {
                studentData[fieldName] = this.processClientFieldValue(fieldName, value);
              }
            });
            
            return {
              ...studentData,
              _rowIndex: index + 2, // Excel row number (1-indexed + header)
              _originalRow: row
            };
          });
          
          resolve({
            success: true,
            headers,
            data: processedData,
            totalRows: dataRows.length,
            sheetName
          });
          
        } catch (error) {
          reject({
            success: false,
            error: error.message
          });
        }
      };
      
      reader.onerror = () => {
        reject({
          success: false,
          error: 'Failed to read Excel file'
        });
      };
      
      reader.readAsArrayBuffer(file);
    });
  }

  // Client-side field mapping (should match server-side)
  static getFieldMapping(header) {
    const mapping = {
      'Full Name': 'fullName',
      'First Name': 'firstName',
      'Last Name': 'lastName',
      'Roll Number': 'rollNumber',
      'Gender': 'gender',
      'Date of Birth': 'dateOfBirth',
      'Primary Mobile': 'primaryMobile',
      'Primary Email': 'primaryEmail',
      'College Email': 'collegeEmail',
      '10th Percentage': 'tenthPercentage',
      '12th Percentage': 'twelfthPercentage',
      'Diploma Percentage': 'diplomaPercentage',
      'CGPA': 'cgpa',
      'Current Arrears': 'currentArrears',
      'History of Arrears': 'historyOfArrears',
      'Native Address': 'nativeAddress',
      'Present Address': 'presentAddress',
      'Native Location': 'nativeLocation',
      'Father Name': 'fatherName',
      'Father Occupation': 'fatherOccupation',
      'Father Mobile': 'fatherMobile',
      'Mother Name': 'motherName',
      'Mother Occupation': 'motherOccupation',
      'Mother Mobile': 'motherMobile',
      'Community': 'community',
      'Nationality': 'nationality',
      'Admission Mode': 'admissionMode',
      'First Graduate': 'firstGraduate',
      'Mother Tongue': 'motherTongue',
      'Languages': 'languages',
      'Aadhar Number': 'aadharNumber',
      'PAN Number': 'panNumber',
      'Passport Number': 'passportNumber',
      'GPA Sem 1': 'gpaSem1',
      'GPA Sem 2': 'gpaSem2',
      'GPA Sem 3': 'gpaSem3',
      'GPA Sem 4': 'gpaSem4',
      'GPA Sem 5': 'gpaSem5',
      'GPA Sem 6': 'gpaSem6',
      'GPA Sem 7': 'gpaSem7',
      'GPA Sem 8': 'gpaSem8',
      'LeetCode ID': 'leetcodeId',
      'GitHub ID': 'githubId',
      'LinkedIn ID': 'linkedinId',
      'Sports Details': 'sportsDetails'
    };
    
    return mapping[header];
  }

  // Process field values on client-side (simplified version of server-side processing)
  static processClientFieldValue(fieldName, value) {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const stringValue = String(value).trim();

    switch (fieldName) {
      case 'rollNumber':
        return stringValue.toUpperCase();

      case 'fullName':
      case 'firstName':
      case 'lastName':
        return this.capitalizeWords(stringValue);

      case 'gender':
        return this.normalizeGender(stringValue);

      case 'primaryEmail':
      case 'collegeEmail':
        return stringValue.toLowerCase();

      case 'languages':
        // Handle languages as comma-separated string and convert to array
        if (stringValue.startsWith('[') && stringValue.endsWith(']')) {
          try {
            return JSON.parse(stringValue);
          } catch (e) {
            // Fall through to string processing
          }
        }
        
        return stringValue
          .split(/[,;|&\n\r]+/)
          .map(lang => {
            const trimmed = String(lang).trim();
            return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
          })
          .filter(lang => lang.length > 0);

      case 'tenthPercentage':
      case 'twelfthPercentage':
      case 'diplomaPercentage':
      case 'cgpa':
        const num = parseFloat(stringValue);
        return isNaN(num) ? null : Math.round(num * 100) / 100;

      case 'currentArrears':
      case 'historyOfArrears':
        const intNum = parseInt(stringValue);
        return isNaN(intNum) ? 0 : intNum;

      case 'firstGraduate':
        const normalized = stringValue.toLowerCase();
        return ['true', 'yes', '1', 'y'].includes(normalized);

      default:
        return stringValue;
    }
  }

  // Helper methods
  static capitalizeWords(str) {
    return str.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  }

  static normalizeGender(value) {
    const normalized = value.toLowerCase();
    if (normalized.includes('male') && !normalized.includes('female')) return 'Male';
    if (normalized.includes('female')) return 'Female';
    if (normalized.includes('other') || normalized.includes('transgender')) return 'Other';
    
    switch (normalized) {
      case 'm': return 'Male';
      case 'f': return 'Female';
      case 'o': return 'Other';
      default: return 'Male';
    }
  }
}

export default StudentAPI;
