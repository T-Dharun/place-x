const multer = require('multer');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger').createModuleLogger('FileUploadMiddleware');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        // Generate unique filename with timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const fileExtension = path.extname(file.originalname);
        const baseName = path.basename(file.originalname, fileExtension);
        const filename = `${baseName}-${uniqueSuffix}${fileExtension}`;
        cb(null, filename);
    }
});

// File filter for Excel files
const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'application/vnd.ms-excel', // .xls
        'text/csv' // .csv
    ];

    const allowedExtensions = ['.xlsx', '.xls', '.csv'];
    const fileExtension = path.extname(file.originalname).toLowerCase();

    if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
        cb(null, true);
    } else {
        cb(new Error('Only Excel files (.xlsx, .xls) and CSV files are allowed'), false);
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
        files: 1 // Only one file at a time
    }
});

// Middleware for single file upload
const uploadSingleFile = (fieldName = 'file') => {
    return (req, res, next) => {
        const singleUpload = upload.single(fieldName);
        
        singleUpload(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                logger.error('Multer error during file upload', { error: err.message, code: err.code });
                
                let message = 'File upload error';
                if (err.code === 'LIMIT_FILE_SIZE') {
                    message = 'File size too large. Maximum allowed size is 5MB';
                } else if (err.code === 'LIMIT_FILE_COUNT') {
                    message = 'Too many files. Only one file is allowed';
                } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
                    message = `Unexpected field name. Expected field name: ${fieldName}`;
                }
                
                return res.status(400).json({
                    success: false,
                    message,
                    error: err.message
                });
            } else if (err) {
                logger.error('General error during file upload', { error: err.message });
                
                return res.status(400).json({
                    success: false,
                    message: 'File upload failed',
                    error: err.message
                });
            }
            
            // Log successful upload
            if (req.file) {
                logger.info('File uploaded successfully', {
                    filename: req.file.filename,
                    originalname: req.file.originalname,
                    size: req.file.size,
                    mimetype: req.file.mimetype
                });
            }
            
            next();
        });
    };
};

// Middleware to validate uploaded file
const validateUploadedFile = (req, res, next) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: 'No file uploaded'
        });
    }

    // Additional file validation
    const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024;
    if (req.file.size > maxSize) {
        // Clean up the uploaded file
        fs.unlink(req.file.path, (err) => {
            if (err) logger.error('Failed to delete oversized file', { error: err.message });
        });
        
        return res.status(400).json({
            success: false,
            message: `File size too large. Maximum allowed size is ${Math.round(maxSize / (1024 * 1024))}MB`
        });
    }

    // Validate file extension
    const allowedExtensions = ['.xlsx', '.xls', '.csv'];
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    
    if (!allowedExtensions.includes(fileExtension)) {
        // Clean up the uploaded file
        fs.unlink(req.file.path, (err) => {
            if (err) logger.error('Failed to delete invalid file', { error: err.message });
        });
        
        return res.status(400).json({
            success: false,
            message: 'Invalid file type. Only Excel files (.xlsx, .xls) and CSV files are allowed'
        });
    }

    next();
};

// Middleware to clean up uploaded files on error
const cleanupOnError = (req, res, next) => {
    const originalSend = res.send;
    const originalJson = res.json;
    
    const cleanup = () => {
        if (req.file && req.file.path && (res.statusCode >= 400)) {
            fs.unlink(req.file.path, (err) => {
                if (err && err.code !== 'ENOENT') {
                    logger.error('Failed to cleanup file on error', { 
                        error: err.message, 
                        filePath: req.file.path 
                    });
                }
            });
        }
    };

    res.send = function(body) {
        cleanup();
        originalSend.call(this, body);
    };

    res.json = function(body) {
        cleanup();
        originalJson.call(this, body);
    };

    next();
};

// Middleware to get file upload statistics
const getUploadStats = (req, res, next) => {
    req.uploadStats = {
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024,
        allowedTypes: ['.xlsx', '.xls', '.csv'],
        uploadsDirectory: uploadsDir
    };
    next();
};

module.exports = {
    uploadSingleFile,
    validateUploadedFile,
    cleanupOnError,
    getUploadStats,
    uploadsDir
};
