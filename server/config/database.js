const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

class DatabaseManager {
    constructor() {
        this.localConnection = null;
        this.cloudConnection = null;
        this.isLocalConnected = false;
        this.isCloudConnected = false;
    }

    /**
     * Initialize database connections
     */
    async initialize() {
        try {
            // Try to connect to local DB (don't fail if it's not available)
            await this.connectToLocalDB();
            
            // Try to connect to cloud DB
            await this.connectToCloudDB();
            
            // Check if at least one connection is available
            if (!this.isLocalConnected && !this.isCloudConnected) {
                throw new Error('No database connections available');
            }
            
            await this.createTables();
            logger.info('Database connections initialized successfully');
            
            if (this.isLocalConnected && this.isCloudConnected) {
                logger.info('Operating in dual-database mode');
            } else if (this.isLocalConnected) {
                logger.info('Operating in local-only mode');
            } else if (this.isCloudConnected) {
                logger.info('Operating in cloud-only mode');
            }
        } catch (error) {
            logger.error('Failed to initialize database connections:', error);
            throw error;
        }
    }

    /**
     * Connect to local MySQL database
     */
    async connectToLocalDB() {
        try {
            const config = {
                host: process.env.LOCAL_DB_HOST,
                port: process.env.LOCAL_DB_PORT,
                user: process.env.LOCAL_DB_USER,
                password: process.env.LOCAL_DB_PASSWORD,
                database: process.env.LOCAL_DB_NAME,
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0,
                enableKeepAlive: true,
                keepAliveInitialDelay: 0,
                timezone: '+00:00'
            };

            this.localConnection = mysql.createPool(config);
            
            // Test connection
            await this.localConnection.execute('SELECT 1');
            this.isLocalConnected = true;
            logger.info('Connected to local MySQL database');
        } catch (error) {
            logger.warn('Local database connection failed, operating without local DB:', error.message);
            this.isLocalConnected = false;
            // Don't throw error for local DB - system should work with cloud only
        }
    }

    /**
     * Connect to cloud MySQL database
     */
    async connectToCloudDB() {
        try {
            const config = {
                host: process.env.CLOUD_DB_HOST,
                port: process.env.CLOUD_DB_PORT,
                user: process.env.CLOUD_DB_USER,
                password: process.env.CLOUD_DB_PASSWORD,
                database: process.env.CLOUD_DB_NAME,
                waitForConnections: true,
                connectionLimit: 5,
                queueLimit: 0,
                enableKeepAlive: true,
                keepAliveInitialDelay: 0,
                timezone: '+00:00',
                ssl: { rejectUnauthorized: false },
                connectTimeout: 30000
            };

            this.cloudConnection = mysql.createPool(config);
            
            // Test connection
            await this.cloudConnection.execute('SELECT 1');
            this.isCloudConnected = true;
            logger.info('Connected to cloud MySQL database');
        } catch (error) {
            logger.warn('Cloud database connection failed:', error.message);
            this.isCloudConnected = false;
            // Don't throw error for cloud DB - let system try to work with available connections
        }
    }

    /**
     * Create database tables
     */
    async createTables() {
        try {
            if (this.isLocalConnected) {
                await this.createLocalTables();
            }
            if (this.isCloudConnected) {
                await this.createCloudTables();
            }
            logger.info('Database tables created successfully');
        } catch (error) {
            logger.error('Failed to create database tables:', error);
            throw error;
        }
    }

    /**
     * Create tables in local database
     */
    async createLocalTables() {
        const queries = [
            // Students table (also in local database for fallback)
            `CREATE TABLE IF NOT EXISTS students (
                id INT AUTO_INCREMENT PRIMARY KEY,
                roll_number VARCHAR(50) NOT NULL UNIQUE,
                full_name VARCHAR(255) NOT NULL,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100) NOT NULL,
                gender ENUM('Male', 'Female', 'Other') NOT NULL,
                date_of_birth DATE NOT NULL,
                primary_mobile VARCHAR(15) NOT NULL,
                primary_email VARCHAR(255) NOT NULL UNIQUE,
                college_email VARCHAR(255) UNIQUE,
                tenth_percentage DECIMAL(5,2),
                twelfth_percentage DECIMAL(5,2),
                diploma_percentage DECIMAL(5,2),
                cgpa DECIMAL(3,2),
                current_arrears INT DEFAULT 0,
                history_of_arrears INT DEFAULT 0,
                native_address TEXT,
                present_address TEXT,
                native_location VARCHAR(255),
                father_name VARCHAR(255),
                father_occupation VARCHAR(255),
                father_mobile VARCHAR(15),
                mother_name VARCHAR(255),
                mother_occupation VARCHAR(255),
                mother_mobile VARCHAR(15),
                community VARCHAR(100),
                nationality VARCHAR(100) DEFAULT 'Indian',
                admission_mode ENUM('Merit', 'Management', 'Sports', 'NRI', 'Other'),
                first_graduate BOOLEAN DEFAULT FALSE,
                mother_tongue VARCHAR(100),
                languages VARCHAR(100),
                aadhar_number VARCHAR(12) UNIQUE,
                pan_number VARCHAR(10) UNIQUE,
                passport_number VARCHAR(20) UNIQUE,
                gpa_sem_1 DECIMAL(3,2),
                gpa_sem_2 DECIMAL(3,2),
                gpa_sem_3 DECIMAL(3,2),
                gpa_sem_4 DECIMAL(3,2),
                gpa_sem_5 DECIMAL(3,2),
                gpa_sem_6 DECIMAL(3,2),
                gpa_sem_7 DECIMAL(3,2),
                gpa_sem_8 DECIMAL(3,2),
                leetcode_id VARCHAR(100),
                github_id VARCHAR(100),
                linkedin_id VARCHAR(100),
                sports_details TEXT,
                academic_year VARCHAR(10) NOT NULL,
                course VARCHAR(100) NOT NULL,
                department VARCHAR(100) NOT NULL,
                current_semester INT,
                is_active BOOLEAN DEFAULT TRUE,
                placement_status ENUM('Eligible', 'Not_Eligible', 'Placed', 'Higher_Studies', 'Entrepreneur') DEFAULT 'Eligible',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_roll_number (roll_number),
                INDEX idx_full_name (full_name),
                INDEX idx_primary_email (primary_email),
                INDEX idx_cgpa (cgpa),
                INDEX idx_current_arrears (current_arrears),
                INDEX idx_academic_year (academic_year),
                INDEX idx_course (course),
                INDEX idx_department (department),
                INDEX idx_placement_status (placement_status)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // Companies table
            `CREATE TABLE IF NOT EXISTS companies (
                id INT AUTO_INCREMENT PRIMARY KEY,
                company_name VARCHAR(255) NOT NULL UNIQUE,
                company_type ENUM('Product', 'Service', 'Startup', 'MNC', 'Government') NOT NULL,
                industry VARCHAR(255),
                location VARCHAR(255),
                website VARCHAR(500),
                description TEXT,
                hr_contact_name VARCHAR(255),
                hr_contact_email VARCHAR(255),
                hr_contact_phone VARCHAR(20),
                min_cgpa DECIMAL(3,2) DEFAULT 0.00,
                max_arrears INT DEFAULT 999,
                eligible_courses JSON,
                package_details JSON,
                job_roles JSON,
                requirements TEXT,
                status ENUM('Active', 'Inactive', 'Blacklisted') DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                created_by INT,
                updated_by INT,
                INDEX idx_company_name (company_name),
                INDEX idx_status (status),
                INDEX idx_created_at (created_at)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // Student-Company mapping table
            `CREATE TABLE IF NOT EXISTS student_company_mappings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_roll_number VARCHAR(50) NOT NULL,
                company_id INT NOT NULL,
                application_status ENUM('Applied', 'Shortlisted', 'Interview_Scheduled', 'Selected', 'Rejected', 'Withdrawn') DEFAULT 'Applied',
                applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                interview_date DATETIME NULL,
                interview_type ENUM('Technical', 'HR', 'Group_Discussion', 'Case_Study', 'Final') NULL,
                interview_feedback TEXT,
                selection_status ENUM('Pending', 'Selected', 'Rejected') DEFAULT 'Pending',
                offer_details JSON,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                created_by INT,
                updated_by INT,
                FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
                UNIQUE KEY unique_student_company (student_roll_number, company_id),
                INDEX idx_student_roll (student_roll_number),
                INDEX idx_company_id (company_id),
                INDEX idx_application_status (application_status),
                INDEX idx_selection_status (selection_status)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // Placement drives table
            `CREATE TABLE IF NOT EXISTS placement_drives (
                id INT AUTO_INCREMENT PRIMARY KEY,
                company_id INT NOT NULL,
                drive_name VARCHAR(255) NOT NULL,
                drive_date DATE NOT NULL,
                registration_start_date DATETIME,
                registration_end_date DATETIME,
                eligible_years JSON,
                min_cgpa DECIMAL(3,2) DEFAULT 0.00,
                max_arrears INT DEFAULT 999,
                job_roles JSON,
                package_offered VARCHAR(255),
                drive_status ENUM('Upcoming', 'Registration_Open', 'Registration_Closed', 'Completed', 'Cancelled') DEFAULT 'Upcoming',
                venue VARCHAR(255),
                contact_person VARCHAR(255),
                instructions TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
                INDEX idx_drive_date (drive_date),
                INDEX idx_company_id (company_id),
                INDEX idx_drive_status (drive_status)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // Admin users table
            `CREATE TABLE IF NOT EXISTS admin_users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(100) NOT NULL UNIQUE,
                email VARCHAR(255) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                full_name VARCHAR(255) NOT NULL,
                role ENUM('Super_Admin', 'Admin', 'Moderator') DEFAULT 'Admin',
                is_active BOOLEAN DEFAULT TRUE,
                last_login TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_username (username),
                INDEX idx_email (email),
                INDEX idx_role (role)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

            // File uploads tracking table
            `CREATE TABLE IF NOT EXISTS file_uploads (
                id INT AUTO_INCREMENT PRIMARY KEY,
                file_name VARCHAR(255) NOT NULL,
                original_name VARCHAR(255) NOT NULL,
                file_path VARCHAR(500) NOT NULL,
                file_size INT NOT NULL,
                file_type VARCHAR(100) NOT NULL,
                upload_type ENUM('Student_Data', 'Company_Mapping', 'Bulk_Update') NOT NULL,
                processing_status ENUM('Pending', 'Processing', 'Completed', 'Failed') DEFAULT 'Pending',
                processed_records INT DEFAULT 0,
                failed_records INT DEFAULT 0,
                error_details JSON,
                uploaded_by INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (uploaded_by) REFERENCES admin_users(id),
                INDEX idx_upload_type (upload_type),
                INDEX idx_processing_status (processing_status),
                INDEX idx_uploaded_by (uploaded_by)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
        ];

        for (const query of queries) {
            await this.localConnection.execute(query);
        }
    }

    /**
     * Create tables in cloud database (student info only)
     */
    async createCloudTables() {
        const studentTableQuery = `
            CREATE TABLE IF NOT EXISTS students (
                id INT AUTO_INCREMENT PRIMARY KEY,
                roll_number VARCHAR(50) NOT NULL UNIQUE,
                full_name VARCHAR(255) NOT NULL,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100) NOT NULL,
                gender ENUM('Male', 'Female', 'Other') NOT NULL,
                date_of_birth DATE NOT NULL,
                primary_mobile VARCHAR(15) NOT NULL,
                primary_email VARCHAR(255) NOT NULL UNIQUE,
                college_email VARCHAR(255) UNIQUE,
                tenth_percentage DECIMAL(5,2),
                twelfth_percentage DECIMAL(5,2),
                diploma_percentage DECIMAL(5,2),
                cgpa DECIMAL(3,2),
                current_arrears INT DEFAULT 0,
                history_of_arrears INT DEFAULT 0,
                native_address TEXT,
                present_address TEXT,
                native_location VARCHAR(255),
                father_name VARCHAR(255),
                father_occupation VARCHAR(255),
                father_mobile VARCHAR(15),
                mother_name VARCHAR(255),
                mother_occupation VARCHAR(255),
                mother_mobile VARCHAR(15),
                community VARCHAR(100),
                nationality VARCHAR(100) DEFAULT 'Indian',
                admission_mode ENUM('Merit', 'Management', 'Sports', 'NRI', 'Other'),
                first_graduate BOOLEAN DEFAULT FALSE,
                mother_tongue VARCHAR(100),
                languages VARCHAR(100),
                aadhar_number VARCHAR(12) UNIQUE,
                pan_number VARCHAR(10) UNIQUE,
                passport_number VARCHAR(20) UNIQUE,
                gpa_sem_1 DECIMAL(3,2),
                gpa_sem_2 DECIMAL(3,2),
                gpa_sem_3 DECIMAL(3,2),
                gpa_sem_4 DECIMAL(3,2),
                gpa_sem_5 DECIMAL(3,2),
                gpa_sem_6 DECIMAL(3,2),
                gpa_sem_7 DECIMAL(3,2),
                gpa_sem_8 DECIMAL(3,2),
                leetcode_id VARCHAR(100),
                github_id VARCHAR(100),
                linkedin_id VARCHAR(100),
                sports_details TEXT,
                academic_year VARCHAR(10) NOT NULL,
                course VARCHAR(100) NOT NULL,
                department VARCHAR(100) NOT NULL,
                current_semester INT,
                is_active BOOLEAN DEFAULT TRUE,
                placement_status ENUM('Eligible', 'Not_Eligible', 'Placed', 'Higher_Studies', 'Entrepreneur') DEFAULT 'Eligible',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_roll_number (roll_number),
                INDEX idx_full_name (full_name),
                INDEX idx_primary_email (primary_email),
                INDEX idx_cgpa (cgpa),
                INDEX idx_current_arrears (current_arrears),
                INDEX idx_academic_year (academic_year),
                INDEX idx_course (course),
                INDEX idx_department (department),
                INDEX idx_placement_status (placement_status)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `;

        await this.cloudConnection.execute(studentTableQuery);
    }

    /**
     * Get local database connection
     */
    getLocalConnection() {
        if (!this.isLocalConnected) {
            throw new Error('Local database is not connected');
        }
        return this.localConnection;
    }

    /**
     * Get cloud database connection
     */
    getCloudConnection() {
        if (!this.isCloudConnected) {
            throw new Error('Cloud database is not connected');
        }
        return this.cloudConnection;
    }

    /**
     * Check connection status
     */
    getConnectionStatus() {
        return {
            local: this.isLocalConnected,
            cloud: this.isCloudConnected
        };
    }

    /**
     * Close all database connections
     */
    async closeConnections() {
        try {
            if (this.localConnection) {
                await this.localConnection.end();
                this.isLocalConnected = false;
            }
            if (this.cloudConnection) {
                await this.cloudConnection.end();
                this.isCloudConnected = false;
            }
            logger.info('Database connections closed successfully');
        } catch (error) {
            logger.error('Error closing database connections:', error);
            throw error;
        }
    }
}

module.exports = new DatabaseManager();
