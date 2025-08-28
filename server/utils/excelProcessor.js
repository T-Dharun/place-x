const XLSX = require('xlsx');
const logger = require('./logger').createModuleLogger('ExcelProcessor');

class ExcelProcessor {
    constructor() {
        // Column mapping for student data
        this.studentColumnMapping = {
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
    }

    /**
     * Process student data from Excel file
     */
    async processStudentExcel(filePath, additionalData = {}) {
        try {
            logger.info('Starting Excel processing', { filePath });

            const workbook = XLSX.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];

            // Convert to JSON
            const rawData = XLSX.utils.sheet_to_json(worksheet, { 
                header: 1,
                defval: null,
                raw: false
            });

            if (rawData.length < 2) {
                throw new Error('Excel file must contain at least a header row and one data row');
            }

            const headers = rawData[0];
            const dataRows = rawData.slice(1);

            // Validate headers
            this.validateHeaders(headers);

            // Process each row
            const processedData = [];
            const errors = [];

            for (let i = 0; i < dataRows.length; i++) {
                const rowIndex = i + 2; // Excel row number (1-indexed + header)
                try {
                    const processedRow = this.processStudentRow(headers, dataRows[i], additionalData);
                    if (processedRow && processedRow.rollNumber) {
                        processedData.push(processedRow);
                    }
                } catch (error) {
                    errors.push({
                        row: rowIndex,
                        error: error.message,
                        data: dataRows[i]
                    });
                    logger.warn(`Error processing row ${rowIndex}: ${error.message}`);
                }
            }

            logger.info(`Excel processing completed: ${processedData.length} valid rows, ${errors.length} errors`);

            return {
                success: true,
                data: processedData,
                errors,
                totalRows: dataRows.length,
                validRows: processedData.length,
                invalidRows: errors.length
            };

        } catch (error) {
            logger.error(`Excel processing failed: ${error.message}`, { filePath });
            throw error;
        }
    }

    /**
     * Process company-student mapping from Excel
     */
    async processCompanyMappingExcel(filePath) {
        try {
            logger.info('Starting company mapping Excel processing', { filePath });

            const workbook = XLSX.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];

            const rawData = XLSX.utils.sheet_to_json(worksheet, {
                header: 1,
                defval: null,
                raw: false
            });

            if (rawData.length < 2) {
                throw new Error('Excel file must contain at least a header row and one data row');
            }

            const headers = rawData[0];
            const dataRows = rawData.slice(1);

            // Expected headers for company mapping
            const expectedHeaders = ['Roll Number', 'Company Name', 'Application Status', 'Notes'];
            this.validateCompanyMappingHeaders(headers, expectedHeaders);

            const processedData = [];
            const errors = [];

            for (let i = 0; i < dataRows.length; i++) {
                const rowIndex = i + 2;
                try {
                    const processedRow = this.processCompanyMappingRow(headers, dataRows[i]);
                    if (processedRow && processedRow.rollNumber && processedRow.companyName) {
                        processedData.push(processedRow);
                    }
                } catch (error) {
                    errors.push({
                        row: rowIndex,
                        error: error.message,
                        data: dataRows[i]
                    });
                }
            }

            return {
                success: true,
                data: processedData,
                errors,
                totalRows: dataRows.length,
                validRows: processedData.length,
                invalidRows: errors.length
            };

        } catch (error) {
            logger.error(`Company mapping Excel processing failed: ${error.message}`, { filePath });
            throw error;
        }
    }

    /**
     * Validate Excel headers for student data
     */
    validateHeaders(headers) {
        const requiredHeaders = ['Full Name', 'Roll Number', 'Gender', 'Primary Mobile', 'Primary Email'];
        const missingHeaders = requiredHeaders.filter(header => !headers.includes(header));

        if (missingHeaders.length > 0) {
            throw new Error(`Missing required headers: ${missingHeaders.join(', ')}`);
        }
    }

    /**
     * Validate headers for company mapping
     */
    validateCompanyMappingHeaders(headers, expectedHeaders) {
        const missingHeaders = expectedHeaders.filter(header => !headers.includes(header));
        
        if (missingHeaders.length > 0) {
            throw new Error(`Missing required headers: ${missingHeaders.join(', ')}`);
        }
    }

    /**
     * Process a single student row
     */
    processStudentRow(headers, rowData, additionalData = {}) {
        const student = { ...additionalData };

        headers.forEach((header, index) => {
            const value = rowData[index];
            const fieldName = this.studentColumnMapping[header];

            if (fieldName && value !== null && value !== undefined && value !== '') {
                student[fieldName] = this.processFieldValue(fieldName, value);
            }
        });

        // Add default values for required fields not in Excel
        student.academicYear = student.academicYear || additionalData.academicYear || '2024-25';
        student.course = student.course || additionalData.course || 'B.Tech';
        student.department = student.department || additionalData.department || 'Computer Science';

        // Validate required fields
        this.validateRequiredStudentFields(student);

        // Process derived fields
        student.fullName = student.fullName || `${student.firstName || ''} ${student.lastName || ''}`.trim();
        
        // Log detailed student data for debugging
        logger.debug('Processed student row', {
            rollNumber: student.rollNumber,
            fullName: student.fullName,
            primaryEmail: student.primaryEmail,
            languages: student.languages,
            languagesType: typeof student.languages,
            languagesIsArray: Array.isArray(student.languages)
        });
        
        return student;
    }

    /**
     * Process a single company mapping row
     */
    processCompanyMappingRow(headers, rowData) {
        const mapping = {};

        headers.forEach((header, index) => {
            const value = rowData[index];
            
            switch (header) {
                case 'Roll Number':
                    mapping.rollNumber = value ? String(value).trim().toUpperCase() : null;
                    break;
                case 'Company Name':
                    mapping.companyName = value ? String(value).trim() : null;
                    break;
                case 'Application Status':
                    mapping.applicationStatus = value ? String(value).trim() : 'Applied';
                    break;
                case 'Notes':
                    mapping.notes = value ? String(value).trim() : null;
                    break;
            }
        });

        if (!mapping.rollNumber || !mapping.companyName) {
            throw new Error('Roll Number and Company Name are required');
        }

        return mapping;
    }

    /**
     * Process field value based on type
     */
    processFieldValue(fieldName, value) {
        // Handle null/undefined/empty values
        if (value === null || value === undefined || value === '') {
            return null;
        }

        // Convert to string for processing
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

            case 'dateOfBirth':
                return this.processDateField(stringValue);

            case 'primaryMobile':
            case 'fatherMobile':
            case 'motherMobile':
                return this.processMobileNumber(stringValue);

            case 'primaryEmail':
            case 'collegeEmail':
                return this.processEmailField(stringValue);

            case 'tenthPercentage':
            case 'twelfthPercentage':
            case 'diplomaPercentage':
            case 'cgpa':
            case 'gpaSem1':
            case 'gpaSem2':
            case 'gpaSem3':
            case 'gpaSem4':
            case 'gpaSem5':
            case 'gpaSem6':
            case 'gpaSem7':
            case 'gpaSem8':
                return this.processNumericField(stringValue);

            case 'currentArrears':
            case 'historyOfArrears':
                return this.processIntegerField(stringValue);

            case 'firstGraduate':
                return this.processBooleanField(stringValue);

            case 'languages':
                return this.processLanguagesField(stringValue);

            case 'aadharNumber':
                return this.processAadharNumber(stringValue);

            case 'panNumber':
                return this.processPanNumber(stringValue);

            default:
                return stringValue;
        }
    }

    /**
     * Validate required student fields
     */
    validateRequiredStudentFields(student) {
        const requiredFields = ['rollNumber', 'fullName', 'gender', 'primaryMobile', 'primaryEmail'];
        const missingFields = requiredFields.filter(field => !student[field]);

        if (missingFields.length > 0) {
            throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
        }
    }

    /**
     * Capitalize words in a string
     */
    capitalizeWords(str) {
        return str.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    }

    /**
     * Normalize gender values
     */
    normalizeGender(value) {
        const normalized = value.toLowerCase();
        if (normalized.includes('male') && !normalized.includes('female')) return 'Male';
        if (normalized.includes('female')) return 'Female';
        if (normalized.includes('other') || normalized.includes('transgender')) return 'Other';
        
        // Default mappings
        switch (normalized) {
            case 'm': return 'Male';
            case 'f': return 'Female';
            case 'o': return 'Other';
            default: return 'Male'; // Default assumption
        }
    }

    /**
     * Process date field
     */
    processDateField(value) {
        try {
            // Handle Excel date serial numbers
            if (!isNaN(value) && value > 1000) {
                const excelDate = new Date((value - 25569) * 86400 * 1000);
                return excelDate.toISOString().split('T')[0];
            }

            // Handle various date formats
            const date = new Date(value);
            if (isNaN(date.getTime())) {
                throw new Error('Invalid date format');
            }

            return date.toISOString().split('T')[0];
        } catch (error) {
            throw new Error(`Invalid date format: ${value}`);
        }
    }

    /**
     * Process mobile number
     */
    processMobileNumber(value) {
        const cleaned = value.replace(/\D/g, '');
        
        if (cleaned.length === 10 && /^[6-9]/.test(cleaned)) {
            return cleaned;
        } else if (cleaned.length === 12 && cleaned.startsWith('91')) {
            return cleaned.substring(2);
        } else if (cleaned.length === 13 && cleaned.startsWith('+91')) {
            return cleaned.substring(3);
        }
        
        throw new Error(`Invalid mobile number format: ${value}`);
    }

    /**
     * Process numeric field
     */
    processNumericField(value) {
        const num = parseFloat(value);
        if (isNaN(num)) {
            return null;
        }
        return Math.round(num * 100) / 100; // Round to 2 decimal places
    }

    /**
     * Process integer field
     */
    processIntegerField(value) {
        const num = parseInt(value);
        return isNaN(num) ? 0 : num;
    }

    /**
     * Process boolean field
     */
    processBooleanField(value) {
        const normalized = String(value).toLowerCase().trim();
        return ['true', 'yes', '1', 'y'].includes(normalized);
    }

    /**
     * Process email field
     */
    processEmailField(value) {
        if (!value) return null;
        
        const email = String(value).trim().toLowerCase();
        
        // Basic email validation and cleanup
        if (email.includes('@') && email.includes('.')) {
            // Remove any extra spaces or invalid characters
            const cleanEmail = email.replace(/\s+/g, '');
            
            // Basic email regex check
            const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
            if (emailRegex.test(cleanEmail)) {
                return cleanEmail;
            }
        }
        
        // Return null for invalid emails rather than throwing error
        return null;
    }

    /**
     * Process languages field
     */
    processLanguagesField(value) {
        if (!value) return null;
        
        // Ensure we're working with a string
        const stringValue = String(value).trim();
        
        console.log(`🔍 Processing languages field:`, {
            originalValue: value,
            stringValue: stringValue,
            type: typeof value
        });
        
        // If it's already a valid JSON array string, parse it
        if (stringValue.startsWith('[') && stringValue.endsWith(']')) {
            try {
                const parsed = JSON.parse(stringValue);
                if (Array.isArray(parsed)) {
                    console.log(`✅ Languages parsed as JSON array:`, parsed);
                    return parsed.filter(lang => lang && String(lang).trim().length > 0);
                }
            } catch (e) {
                console.log(`❌ Failed to parse as JSON:`, e.message);
                // Fall through to string processing
            }
        }
        
        // Split by common delimiters and clean up
        const languages = stringValue
            .split(/[,;|&\n\r]+/)
            .map(lang => {
                const trimmed = String(lang).trim();
                // Capitalize first letter of each language
                return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
            })
            .filter(lang => lang.length > 0);
            
        console.log(`🔄 Languages processed as array:`, languages);
        return languages.length > 0 ? languages : null;
    }

    /**
     * Process Aadhar number
     */
    processAadharNumber(value) {
        const cleaned = value.replace(/\D/g, '');
        return cleaned.length === 12 ? cleaned : null;
    }

    /**
     * Process PAN number
     */
    processPanNumber(value) {
        const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        return panRegex.test(cleaned) ? cleaned : null;
    }

    /**
     * Generate sample Excel template for students
     */
    generateStudentTemplate() {
        const headers = Object.keys(this.studentColumnMapping);
        const sampleData = [
            ['John Doe', 'John', 'Doe', 'CS001', 'Male', '2000-01-15', '9876543210', 'john@example.com', 'john.cs@college.edu', '85.5', '78.2', '', '8.5', '0', '1', '123 Main St', '456 College St', 'Chennai', 'John Sr.', 'Engineer', '9876543211', 'Jane Doe', 'Teacher', '9876543212', 'OC', 'Indian', 'Merit', 'false', 'Tamil', 'Tamil,English', '123456789012', 'ABCDE1234F', '', '8.2', '8.3', '8.1', '8.4', '8.5', '8.6', '8.7', '8.8', 'john_leetcode', 'john_github', 'john_linkedin', 'Cricket, Football']
        ];

        const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleData]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Students');

        return wb;
    }

    /**
     * Generate sample Excel template for company mapping
     */
    generateCompanyMappingTemplate() {
        const headers = ['Roll Number', 'Company Name', 'Application Status', 'Notes'];
        const sampleData = [
            ['CS001', 'TCS', 'Applied', 'First round completed'],
            ['CS002', 'Infosys', 'Shortlisted', 'Technical interview scheduled'],
            ['CS003', 'Wipro', 'Selected', 'Offer letter received']
        ];

        const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleData]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Company_Mapping');

        return wb;
    }
}

module.exports = new ExcelProcessor();
