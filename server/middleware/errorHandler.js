const logger = require('../utils/logger').createModuleLogger('ErrorHandling');

// Error class for application-specific errors
class AppError extends Error {
    constructor(message, statusCode, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        this.name = this.constructor.name;
        
        Error.captureStackTrace(this, this.constructor);
    }
}

// Database error handler
const handleDatabaseError = (error) => {
    let message = 'Database operation failed';
    let statusCode = 500;

    // MySQL specific error codes
    switch (error.code) {
        case 'ER_DUP_ENTRY':
            message = 'Duplicate entry. This record already exists';
            statusCode = 409;
            break;
        case 'ER_NO_REFERENCED_ROW_2':
            message = 'Referenced record not found';
            statusCode = 400;
            break;
        case 'ER_ROW_IS_REFERENCED_2':
            message = 'Cannot delete record as it is referenced by other records';
            statusCode = 400;
            break;
        case 'ER_DATA_TOO_LONG':
            message = 'Data too long for field';
            statusCode = 400;
            break;
        case 'ER_BAD_NULL_ERROR':
            message = 'Required field cannot be null';
            statusCode = 400;
            break;
        case 'ER_ACCESS_DENIED_ERROR':
            message = 'Database access denied';
            statusCode = 500;
            break;
        case 'ECONNREFUSED':
            message = 'Database connection refused';
            statusCode = 500;
            break;
        case 'ETIMEDOUT':
            message = 'Database connection timeout';
            statusCode = 500;
            break;
        default:
            if (error.sqlMessage) {
                message = `Database error: ${error.sqlMessage}`;
            }
    }

    return new AppError(message, statusCode);
};

// Validation error handler
const handleValidationError = (error) => {
    if (error.message && error.message.includes('Validation failed')) {
        return new AppError(error.message, 400);
    }
    return new AppError('Invalid input data', 400);
};

// File upload error handler
const handleFileUploadError = (error) => {
    let message = 'File upload failed';
    
    if (error.message.includes('file size')) {
        message = 'File size too large';
    } else if (error.message.includes('file type')) {
        message = 'Invalid file type';
    } else if (error.message.includes('file format')) {
        message = 'Invalid file format';
    }
    
    return new AppError(message, 400);
};

// JWT error handler
const handleJWTError = (error) => {
    if (error.name === 'JsonWebTokenError') {
        return new AppError('Invalid token', 401);
    } else if (error.name === 'TokenExpiredError') {
        return new AppError('Token expired', 401);
    }
    return new AppError('Authentication failed', 401);
};

// Main error handling middleware
const globalErrorHandler = (error, req, res, next) => {
    let err = { ...error };
    err.message = error.message;
    err.stack = error.stack;

    // Log the error
    logger.error('Global error handler triggered', {
        error: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        body: req.body
    });

    // Handle different types of errors
    if (error.code && (error.code.startsWith('ER_') || ['ECONNREFUSED', 'ETIMEDOUT'].includes(error.code))) {
        err = handleDatabaseError(error);
    } else if (error.message && error.message.includes('Validation failed')) {
        err = handleValidationError(error);
    } else if (error.message && (error.message.includes('file') || error.message.includes('upload'))) {
        err = handleFileUploadError(error);
    } else if (error.name && ['JsonWebTokenError', 'TokenExpiredError'].includes(error.name)) {
        err = handleJWTError(error);
    } else if (!err.isOperational) {
        // Programming or other unknown error: don't leak error details
        err = new AppError('Something went wrong', 500);
    }

    // Set default values
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    // Send error response
    const errorResponse = {
        success: false,
        status: err.status,
        message: err.message
    };

    // Add stack trace in development
    if (process.env.NODE_ENV === 'development') {
        errorResponse.stack = err.stack;
        errorResponse.error = err;
    }

    res.status(err.statusCode).json(errorResponse);
};

// Handle unhandled route errors
const handleNotFound = (req, res, next) => {
    const message = `Route ${req.originalUrl} not found`;
    const error = new AppError(message, 404);
    next(error);
};

// Async error wrapper
const asyncErrorHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

// Handle uncaught exceptions
const handleUncaughtException = () => {
    process.on('uncaughtException', (error) => {
        logger.error('Uncaught Exception! Shutting down...', {
            error: error.message,
            stack: error.stack
        });
        
        process.exit(1);
    });
};

// Handle unhandled promise rejections
const handleUnhandledRejection = () => {
    process.on('unhandledRejection', (reason, promise) => {
        logger.error('Unhandled Rejection! Shutting down...', {
            reason: reason.message || reason,
            promise: promise
        });
        
        process.exit(1);
    });
};

// Graceful shutdown handler
const handleGracefulShutdown = (server) => {
    const shutdown = (signal) => {
        logger.info(`${signal} received. Starting graceful shutdown...`);
        
        server.close((err) => {
            if (err) {
                logger.error('Error during server shutdown', { error: err.message });
                process.exit(1);
            }
            
            logger.info('Server closed successfully');
            process.exit(0);
        });
        
        // Force close after 10 seconds
        setTimeout(() => {
            logger.error('Could not close connections in time, forcefully shutting down');
            process.exit(1);
        }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
};

// Rate limiting error handler
const handleRateLimitError = (req, res) => {
    logger.warn('Rate limit exceeded', {
        ip: req.ip,
        url: req.url,
        userAgent: req.get('User-Agent')
    });
    
    res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later',
        error: 'Rate limit exceeded'
    });
};

module.exports = {
    AppError,
    globalErrorHandler,
    handleNotFound,
    asyncErrorHandler,
    handleUncaughtException,
    handleUnhandledRejection,
    handleGracefulShutdown,
    handleRateLimitError,
    handleDatabaseError,
    handleValidationError,
    handleFileUploadError,
    handleJWTError
};
