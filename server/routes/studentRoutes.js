const express = require('express');
const StudentController = require('../controllers/StudentController');
const { 
    validateStudentCreation, 
    validateStudentUpdate, 
    validateExcelUpload,
    validateAdvancedSearch,
    validateRollNumberParam,
    validateFilterParams,
    handleValidationErrors,
    sanitizeRequestBody
} = require('../middleware/validation');
const { 
    uploadSingleFile, 
    validateUploadedFile, 
    cleanupOnError 
} = require('../middleware/fileUpload');
const { asyncErrorHandler } = require('../middleware/errorHandler');

const router = express.Router();

// Apply middleware to all routes
router.use(sanitizeRequestBody);

/**
 * @route   POST /api/students
 * @desc    Create a new student
 * @access  Private (Admin)
 */
router.post('/',
    validateStudentCreation,
    handleValidationErrors,
    asyncErrorHandler(StudentController.createStudent)
);

/**
 * @route   GET /api/students
 * @desc    Get students with filtering and pagination
 * @access  Private (Admin)
 * @query   academicYear, course, department, minCgpa, maxArrears, placementStatus, gender, search, page, limit
 */
router.get('/',
    validateFilterParams,
    asyncErrorHandler(StudentController.getStudents)
);

/**
 * @route   GET /api/students/stats
 * @desc    Get student statistics
 * @access  Private (Admin)
 * @query   academicYear, course, department
 */
router.get('/stats',
    asyncErrorHandler(StudentController.getStudentStats)
);

/**
 * @route   POST /api/students/search
 * @desc    Advanced search for students
 * @access  Private (Admin)
 */
router.post('/search',
    validateAdvancedSearch,
    handleValidationErrors,
    asyncErrorHandler(StudentController.searchStudents)
);

/**
 * @route   GET /api/students/template
 * @desc    Download Excel template for student data
 * @access  Private (Admin)
 */
router.get('/template',
    asyncErrorHandler(StudentController.downloadTemplate)
);

/**
 * @route   POST /api/students/upload
 * @desc    Upload and process Excel file for student data
 * @access  Private (Admin)
 */
router.post('/upload',
    cleanupOnError,
    uploadSingleFile('excelFile'),
    validateUploadedFile,
    validateExcelUpload,
    handleValidationErrors,
    asyncErrorHandler(StudentController.uploadStudentExcel)
);

/**
 * @route   PUT /api/students/bulk-update
 * @desc    Update multiple students from Excel file
 * @access  Private (Admin)
 */
router.put('/bulk-update',
    cleanupOnError,
    uploadSingleFile('excelFile'),
    validateUploadedFile,
    asyncErrorHandler(StudentController.updateStudentsFromExcel)
);

/**
 * @route   GET /api/students/:rollNumber
 * @desc    Get student by roll number
 * @access  Private (Admin)
 */
router.get('/:rollNumber',
    validateRollNumberParam,
    asyncErrorHandler(StudentController.getStudentByRollNumber)
);

/**
 * @route   PUT /api/students/:rollNumber
 * @desc    Update student information
 * @access  Private (Admin)
 */
router.put('/:rollNumber',
    validateRollNumberParam,
    validateStudentUpdate,
    handleValidationErrors,
    asyncErrorHandler(StudentController.updateStudent)
);

/**
 * @route   DELETE /api/students/:rollNumber
 * @desc    Delete student (soft delete)
 * @access  Private (Admin)
 */
router.delete('/:rollNumber',
    validateRollNumberParam,
    asyncErrorHandler(StudentController.deleteStudent)
);

module.exports = router;
