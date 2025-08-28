const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger').createModuleLogger('ValidationMiddleware');

// Validation rules for student creation
const validateStudentCreation = [
    body('rollNumber')
        .notEmpty()
        .withMessage('Roll number is required')
        .isLength({ min: 1, max: 50 })
        .withMessage('Roll number must be between 1 and 50 characters')
        .matches(/^[A-Z0-9]+$/)
        .withMessage('Roll number must contain only uppercase letters and numbers'),
    
    body('fullName')
        .notEmpty()
        .withMessage('Full name is required')
        .isLength({ min: 2, max: 255 })
        .withMessage('Full name must be between 2 and 255 characters')
        .trim(),
    
    body('firstName')
        .notEmpty()
        .withMessage('First name is required')
        .isLength({ min: 1, max: 100 })
        .withMessage('First name must be between 1 and 100 characters')
        .trim(),
    
    body('lastName')
        .notEmpty()
        .withMessage('Last name is required')
        .isLength({ min: 1, max: 100 })
        .withMessage('Last name must be between 1 and 100 characters')
        .trim(),
    
    body('gender')
        .notEmpty()
        .withMessage('Gender is required')
        .isIn(['Male', 'Female', 'Other'])
        .withMessage('Gender must be Male, Female, or Other'),
    
    body('dateOfBirth')
        .notEmpty()
        .withMessage('Date of birth is required')
        .isISO8601()
        .withMessage('Date of birth must be a valid date (YYYY-MM-DD)')
        .custom((value) => {
            const date = new Date(value);
            const now = new Date();
            if (date >= now) {
                throw new Error('Date of birth must be in the past');
            }
            return true;
        }),
    
    body('primaryMobile')
        .notEmpty()
        .withMessage('Primary mobile is required')
        .matches(/^[6-9]\d{9}$/)
        .withMessage('Primary mobile must be a valid 10-digit Indian mobile number'),
    
    body('primaryEmail')
        .notEmpty()
        .withMessage('Primary email is required')
        .isEmail()
        .withMessage('Primary email must be a valid email address')
        .normalizeEmail(),
    
    body('collegeEmail')
        .optional({ nullable: true, checkFalsy: true })
        .isEmail()
        .withMessage('College email must be a valid email address')
        .normalizeEmail(),
    
    body('cgpa')
        .optional({ nullable: true })
        .isFloat({ min: 0, max: 10 })
        .withMessage('CGPA must be between 0 and 10'),
    
    body('currentArrears')
        .optional({ nullable: true })
        .isInt({ min: 0 })
        .withMessage('Current arrears must be a non-negative integer'),
    
    body('historyOfArrears')
        .optional({ nullable: true })
        .isInt({ min: 0 })
        .withMessage('History of arrears must be a non-negative integer'),
    
    body('academicYear')
        .notEmpty()
        .withMessage('Academic year is required')
        .isLength({ min: 4, max: 10 })
        .withMessage('Academic year must be between 4 and 10 characters'),
    
    body('course')
        .notEmpty()
        .withMessage('Course is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Course must be between 2 and 100 characters'),
    
    body('department')
        .notEmpty()
        .withMessage('Department is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Department must be between 2 and 100 characters')
];

// Validation rules for student update
const validateStudentUpdate = [
    body('fullName')
        .optional()
        .isLength({ min: 2, max: 255 })
        .withMessage('Full name must be between 2 and 255 characters')
        .trim(),
    
    body('firstName')
        .optional()
        .isLength({ min: 1, max: 100 })
        .withMessage('First name must be between 1 and 100 characters')
        .trim(),
    
    body('lastName')
        .optional()
        .isLength({ min: 1, max: 100 })
        .withMessage('Last name must be between 1 and 100 characters')
        .trim(),
    
    body('gender')
        .optional()
        .isIn(['Male', 'Female', 'Other'])
        .withMessage('Gender must be Male, Female, or Other'),
    
    body('dateOfBirth')
        .optional()
        .isISO8601()
        .withMessage('Date of birth must be a valid date (YYYY-MM-DD)')
        .custom((value) => {
            if (value) {
                const date = new Date(value);
                const now = new Date();
                if (date >= now) {
                    throw new Error('Date of birth must be in the past');
                }
            }
            return true;
        }),
    
    body('primaryMobile')
        .optional()
        .matches(/^[6-9]\d{9}$/)
        .withMessage('Primary mobile must be a valid 10-digit Indian mobile number'),
    
    body('primaryEmail')
        .optional()
        .isEmail()
        .withMessage('Primary email must be a valid email address')
        .normalizeEmail(),
    
    body('collegeEmail')
        .optional({ nullable: true, checkFalsy: true })
        .isEmail()
        .withMessage('College email must be a valid email address')
        .normalizeEmail(),
    
    body('cgpa')
        .optional({ nullable: true })
        .isFloat({ min: 0, max: 10 })
        .withMessage('CGPA must be between 0 and 10'),
    
    body('currentArrears')
        .optional({ nullable: true })
        .isInt({ min: 0 })
        .withMessage('Current arrears must be a non-negative integer'),
    
    body('historyOfArrears')
        .optional({ nullable: true })
        .isInt({ min: 0 })
        .withMessage('History of arrears must be a non-negative integer')
];

// Validation rules for Excel upload
const validateExcelUpload = [
    body('academicYear')
        .notEmpty()
        .withMessage('Academic year is required for Excel upload')
        .isLength({ min: 4, max: 10 })
        .withMessage('Academic year must be between 4 and 10 characters'),
    
    body('course')
        .notEmpty()
        .withMessage('Course is required for Excel upload')
        .isLength({ min: 2, max: 100 })
        .withMessage('Course must be between 2 and 100 characters'),
    
    body('department')
        .notEmpty()
        .withMessage('Department is required for Excel upload')
        .isLength({ min: 2, max: 100 })
        .withMessage('Department must be between 2 and 100 characters')
];

// Validation rules for advanced search
const validateAdvancedSearch = [
    body('academicYears')
        .optional()
        .isArray()
        .withMessage('Academic years must be an array'),
    
    body('courses')
        .optional()
        .isArray()
        .withMessage('Courses must be an array'),
    
    body('departments')
        .optional()
        .isArray()
        .withMessage('Departments must be an array'),
    
    body('minCgpa')
        .optional({ nullable: true })
        .isFloat({ min: 0, max: 10 })
        .withMessage('Minimum CGPA must be between 0 and 10'),
    
    body('maxArrears')
        .optional({ nullable: true })
        .isInt({ min: 0 })
        .withMessage('Maximum arrears must be a non-negative integer'),
    
    body('placementStatus')
        .optional()
        .isIn(['Eligible', 'Not_Eligible', 'Placed', 'Higher_Studies', 'Entrepreneur'])
        .withMessage('Invalid placement status'),
    
    body('gender')
        .optional()
        .isIn(['Male', 'Female', 'Other'])
        .withMessage('Gender must be Male, Female, or Other'),
    
    body('searchText')
        .optional()
        .isLength({ min: 1, max: 255 })
        .withMessage('Search text must be between 1 and 255 characters'),
    
    body('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    
    body('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100')
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        const validationErrors = errors.array().map(error => ({
            field: error.param,
            message: error.msg,
            value: error.value
        }));
        
        logger.warn('Validation failed', { errors: validationErrors, path: req.path });
        
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: validationErrors
        });
    }
    
    next();
};

// Middleware to validate roll number parameter
const validateRollNumberParam = (req, res, next) => {
    const { rollNumber } = req.params;
    
    if (!rollNumber) {
        return res.status(400).json({
            success: false,
            message: 'Roll number is required'
        });
    }
    
    if (!/^[A-Z0-9]+$/.test(rollNumber)) {
        return res.status(400).json({
            success: false,
            message: 'Roll number must contain only uppercase letters and numbers'
        });
    }
    
    if (rollNumber.length > 50) {
        return res.status(400).json({
            success: false,
            message: 'Roll number must not exceed 50 characters'
        });
    }
    
    next();
};

// Middleware to validate query parameters for filtering
const validateFilterParams = (req, res, next) => {
    const { page, limit, minCgpa, maxArrears } = req.query;
    
    // Validate page
    if (page && (!Number.isInteger(+page) || +page < 1)) {
        return res.status(400).json({
            success: false,
            message: 'Page must be a positive integer'
        });
    }
    
    // Validate limit
    if (limit && (!Number.isInteger(+limit) || +limit < 1 || +limit > 100)) {
        return res.status(400).json({
            success: false,
            message: 'Limit must be between 1 and 100'
        });
    }
    
    // Validate minCgpa
    if (minCgpa && (isNaN(+minCgpa) || +minCgpa < 0 || +minCgpa > 10)) {
        return res.status(400).json({
            success: false,
            message: 'Minimum CGPA must be between 0 and 10'
        });
    }
    
    // Validate maxArrears
    if (maxArrears && (!Number.isInteger(+maxArrears) || +maxArrears < 0)) {
        return res.status(400).json({
            success: false,
            message: 'Maximum arrears must be a non-negative integer'
        });
    }
    
    next();
};

// Middleware to sanitize request body
const sanitizeRequestBody = (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
        // Remove any undefined or null values
        Object.keys(req.body).forEach(key => {
            if (req.body[key] === undefined || req.body[key] === null || req.body[key] === '') {
                delete req.body[key];
            }
        });
        
        // Trim string values
        Object.keys(req.body).forEach(key => {
            if (typeof req.body[key] === 'string') {
                req.body[key] = req.body[key].trim();
            }
        });
    }
    
    next();
};

module.exports = {
    validateStudentCreation,
    validateStudentUpdate,
    validateExcelUpload,
    validateAdvancedSearch,
    validateRollNumberParam,
    validateFilterParams,
    handleValidationErrors,
    sanitizeRequestBody
};
