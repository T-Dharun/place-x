require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Import configurations and utilities
const databaseManager = require('./config/database');
const logger = require('./utils/logger');

// Import middleware
const { 
    globalErrorHandler, 
    handleNotFound, 
    handleUncaughtException, 
    handleUnhandledRejection,
    handleGracefulShutdown,
    handleRateLimitError
} = require('./middleware/errorHandler');

// Import routes
const studentRoutes = require('./routes/studentRoutes');

class PlacementServer {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 5000;
        this.server = null;
        
        // Handle uncaught exceptions and unhandled rejections
        this.setupProcessHandlers();
        
        // Initialize server
        this.initializeServer();
    }

    /**
     * Setup process-level error handlers
     */
    setupProcessHandlers() {
        handleUncaughtException();
        handleUnhandledRejection();
    }

    /**
     * Initialize the server
     */
    async initializeServer() {
        try {
            await this.setupMiddleware();
            await this.setupDatabase();
            this.setupRoutes();
            this.setupErrorHandling();
            await this.startServer();
        } catch (error) {
            logger.error('Failed to initialize server', { error: error.message });
            process.exit(1);
        }
    }

    /**
     * Setup middleware
     */
    async setupMiddleware() {
        // Security middleware
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    scriptSrc: ["'self'"],
                    imgSrc: ["'self'", "data:", "https:"],
                }
            },
            crossOriginEmbedderPolicy: false
        }));

        // CORS configuration
        const corsOptions = {
            origin: "*",
            credentials: true,
            optionsSuccessStatus: 200,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
        };
        this.app.use(cors(corsOptions));

        // Rate limiting
        const limiter = rateLimit({
            windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
            max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
            message: {
                success: false,
                message: 'Too many requests from this IP, please try again later',
                error: 'Rate limit exceeded'
            },
            standardHeaders: true,
            legacyHeaders: false,
            handler: handleRateLimitError
        });
        this.app.use('/api/', limiter);

        // Body parsing middleware
        this.app.use(express.json({ 
            limit: '10mb',
            verify: (req, res, buf) => {
                req.rawBody = buf;
            }
        }));
        this.app.use(express.urlencoded({ 
            extended: true, 
            limit: '10mb' 
        }));

        // Request logging middleware
        this.app.use((req, res, next) => {
            const startTime = Date.now();
            
            res.on('finish', () => {
                const duration = Date.now() - startTime;
                logger.info('HTTP Request', {
                    method: req.method,
                    url: req.url,
                    statusCode: res.statusCode,
                    duration: `${duration}ms`,
                    ip: req.ip,
                    userAgent: req.get('User-Agent')
                });
            });
            
            next();
        });

        logger.info('Middleware setup completed');
    }

    /**
     * Setup database connections
     */
    async setupDatabase() {
        try {
            await databaseManager.initialize();
            logger.info('Database setup completed');
        } catch (error) {
            logger.error('Database setup failed', { error: error.message });
            throw error;
        }
    }

    /**
     * Setup API routes
     */
    setupRoutes() {
        // Health check endpoint
        this.app.get('/health', async (req, res) => {
            try {
                const connectionStatus = databaseManager.getConnectionStatus();
                const healthStatus = {
                    status: 'healthy',
                    timestamp: new Date().toISOString(),
                    uptime: process.uptime(),
                    database: {
                        cloud: connectionStatus.cloud,
                        local: connectionStatus.local,
                        hasConnection: connectionStatus.cloud || connectionStatus.local
                    },
                    environment: process.env.NODE_ENV || 'development'
                };

                if (!healthStatus.database.hasConnection) {
                    healthStatus.status = 'unhealthy';
                    return res.status(503).json(healthStatus);
                }

                res.json(healthStatus);
            } catch (error) {
                res.status(503).json({
                    status: 'unhealthy',
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // API routes
        this.app.use('/api/students', studentRoutes);

        // API info endpoint
        this.app.get('/api', (req, res) => {
            res.json({
                success: true,
                message: 'PlaceX Student Management API',
                version: '1.0.0',
                documentation: '/api/docs',
                endpoints: {
                    students: '/api/students',
                    health: '/health'
                }
            });
        });

        logger.info('Routes setup completed');
    }

    /**
     * Setup error handling
     */
    setupErrorHandling() {
        // Handle 404 for undefined routes
        this.app.use(handleNotFound);
        
        // Global error handler
        this.app.use(globalErrorHandler);
        
        logger.info('Error handling setup completed');
    }

    /**
     * Start the server
     */
    async startServer() {
        return new Promise((resolve, reject) => {
            this.server = this.app.listen(this.port, (error) => {
                if (error) {
                    logger.error('Failed to start server', { error: error.message });
                    reject(error);
                    return;
                }

                logger.info(`Server started successfully`, {
                    port: this.port,
                    environment: process.env.NODE_ENV || 'development',
                    pid: process.pid,
                    nodeVersion: process.version
                });

                console.log(`
╔══════════════════════════════════════════════════════╗
║                    PlaceX Server                     ║
║              Student Management System               ║
╠══════════════════════════════════════════════════════╣
║  🚀 Server running on: http://localhost:${this.port}      ║
║  📊 Environment: ${(process.env.NODE_ENV || 'development').padEnd(35)} ║
║  📋 API Base URL: http://localhost:${this.port}/api        ║
║  ❤️  Health Check: http://localhost:${this.port}/health     ║
╚══════════════════════════════════════════════════════╝
                `);

                resolve();
            });

            // Setup graceful shutdown
            handleGracefulShutdown(this.server);
        });
    }

    /**
     * Get app instance
     */
    getApp() {
        return this.app;
    }

    /**
     * Get server instance
     */
    getServer() {
        return this.server;
    }

    /**
     * Stop the server
     */
    async stop() {
        return new Promise((resolve) => {
            if (this.server) {
                this.server.close(async () => {
                    await databaseManager.closeConnections();
                    logger.info('Server stopped successfully');
                    resolve();
                });
            } else {
                resolve();
            }
        });
    }
}

// Create and start server
const placementServer = new PlacementServer();

// Export for testing
module.exports = placementServer;