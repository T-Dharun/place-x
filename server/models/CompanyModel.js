const Joi = require('joi');
const databaseManager = require('../config/database');
const logger = require('../utils/logger').createModuleLogger('CompanyModel');

class CompanyModel {
    constructor() {
        this.validationSchema = Joi.object({
            companyName: Joi.string().required().max(255).trim(),
            companyType: Joi.string().valid('Product', 'Service', 'Startup', 'MNC', 'Government').required(),
            industry: Joi.string().allow(null, '').max(255),
            location: Joi.string().allow(null, '').max(255),
            website: Joi.string().uri().allow(null, '').max(500),
            description: Joi.string().allow(null, '').max(1000),
            hrContactName: Joi.string().allow(null, '').max(255),
            hrContactEmail: Joi.string().email().allow(null, '').max(255),
            hrContactPhone: Joi.string().allow(null, '').pattern(/^[6-9]\d{9}$/),
            minCgpa: Joi.number().min(0).max(10).precision(2).default(0.00),
            maxArrears: Joi.number().integer().min(0).default(999),
            eligibleCourses: Joi.array().items(Joi.string()).allow(null),
            packageDetails: Joi.object().allow(null),
            jobRoles: Joi.array().items(Joi.string()).allow(null),
            requirements: Joi.string().allow(null, '').max(1000),
            status: Joi.string().valid('Active', 'Inactive', 'Blacklisted').default('Active')
        });
    }

    /**
     * Validate company data
     */
    validateCompanyData(data) {
        const { error, value } = this.validationSchema.validate(data, {
            allowUnknown: false,
            stripUnknown: true,
            abortEarly: false
        });

        if (error) {
            const validationErrors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));
            throw new Error(`Validation failed: ${JSON.stringify(validationErrors)}`);
        }

        return value;
    }

    /**
     * Create a new company
     */
    async createCompany(companyData, createdBy = null) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                throw new Error('Local database connection not available');
            }

            // Validate data
            const validatedData = this.validateCompanyData(companyData);

            // Check if company already exists
            const existingCompany = await this.getCompanyByName(validatedData.companyName);
            if (existingCompany) {
                throw new Error(`Company with name ${validatedData.companyName} already exists`);
            }

            // Prepare data for insertion
            const insertData = this.prepareDataForInsertion(validatedData, createdBy);

            const localConnection = databaseManager.getLocalConnection();
            const [result] = await localConnection.execute(
                this.getInsertQuery(),
                Object.values(insertData)
            );

            const companyId = result.insertId;
            logger.info(`Company ${validatedData.companyName} created successfully`, { companyId });

            return {
                success: true,
                companyId,
                companyName: validatedData.companyName,
                message: 'Company created successfully'
            };

        } catch (error) {
            logger.error(`Failed to create company: ${error.message}`, { companyData: companyData.companyName });
            throw error;
        }
    }

    /**
     * Get company by name
     */
    async getCompanyByName(companyName) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                return null;
            }

            const localConnection = databaseManager.getLocalConnection();
            const [rows] = await localConnection.execute(
                'SELECT * FROM companies WHERE company_name = ? AND status != ?',
                [companyName, 'Inactive']
            );

            return rows.length > 0 ? this.formatCompanyData(rows[0]) : null;
        } catch (error) {
            logger.error(`Failed to get company by name: ${error.message}`, { companyName });
            throw error;
        }
    }

    /**
     * Get company by ID
     */
    async getCompanyById(companyId) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                return null;
            }

            const localConnection = databaseManager.getLocalConnection();
            const [rows] = await localConnection.execute(
                'SELECT * FROM companies WHERE id = ? AND status != ?',
                [companyId, 'Inactive']
            );

            return rows.length > 0 ? this.formatCompanyData(rows[0]) : null;
        } catch (error) {
            logger.error(`Failed to get company by ID: ${error.message}`, { companyId });
            throw error;
        }
    }

    /**
     * Get companies with filtering and pagination
     */
    async getCompanies(filters = {}, pagination = { page: 1, limit: 50 }) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                return { companies: [], total: 0, message: 'Local database not available' };
            }

            const localConnection = databaseManager.getLocalConnection();
            const { whereClause, values } = this.buildWhereClause(filters);
            const offset = (pagination.page - 1) * pagination.limit;

            // Get total count
            const countQuery = `SELECT COUNT(*) as total FROM companies ${whereClause}`;
            const [countResult] = await localConnection.execute(countQuery, values);
            const total = countResult[0].total;

            // Get companies
            const companiesQuery = `
                SELECT * FROM companies 
                ${whereClause} 
                ORDER BY created_at DESC 
                LIMIT ? OFFSET ?
            `;
            const [companies] = await localConnection.execute(companiesQuery, [...values, pagination.limit, offset]);

            return {
                companies: companies.map(company => this.formatCompanyData(company)),
                total,
                page: pagination.page,
                limit: pagination.limit,
                totalPages: Math.ceil(total / pagination.limit)
            };

        } catch (error) {
            logger.error(`Failed to get companies: ${error.message}`, { filters, pagination });
            throw error;
        }
    }

    /**
     * Update company information
     */
    async updateCompany(companyId, updateData, updatedBy = null) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                throw new Error('Local database connection not available');
            }

            // Validate update data
            const validatedData = this.validateCompanyData(updateData);

            // Check if company exists
            const existingCompany = await this.getCompanyById(companyId);
            if (!existingCompany) {
                throw new Error(`Company with ID ${companyId} not found`);
            }

            // Prepare data for update
            const updateFields = this.prepareDataForUpdate(validatedData, updatedBy);

            const localConnection = databaseManager.getLocalConnection();
            const setClause = Object.keys(updateFields).map(key => `${this.convertToSnakeCase(key)} = ?`).join(', ');
            const values = [...Object.values(updateFields), companyId];

            await localConnection.execute(
                `UPDATE companies SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
                values
            );

            logger.info(`Company ${companyId} updated successfully`);

            return {
                success: true,
                companyId,
                message: 'Company updated successfully'
            };

        } catch (error) {
            logger.error(`Failed to update company: ${error.message}`, { companyId });
            throw error;
        }
    }

    /**
     * Delete company (soft delete)
     */
    async deleteCompany(companyId) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                throw new Error('Local database connection not available');
            }

            const localConnection = databaseManager.getLocalConnection();
            await localConnection.execute(
                'UPDATE companies SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                ['Inactive', companyId]
            );

            logger.info(`Company ${companyId} deleted successfully`);
            return {
                success: true,
                companyId,
                message: 'Company deleted successfully'
            };

        } catch (error) {
            logger.error(`Failed to delete company: ${error.message}`, { companyId });
            throw error;
        }
    }

    /**
     * Get insert query for company
     */
    getInsertQuery() {
        return `
            INSERT INTO companies (
                company_name, company_type, industry, location, website, description,
                hr_contact_name, hr_contact_email, hr_contact_phone, min_cgpa, max_arrears,
                eligible_courses, package_details, job_roles, requirements, status, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
    }

    /**
     * Prepare data for database insertion
     */
    prepareDataForInsertion(data, createdBy) {
        return {
            companyName: data.companyName,
            companyType: data.companyType,
            industry: data.industry || null,
            location: data.location || null,
            website: data.website || null,
            description: data.description || null,
            hrContactName: data.hrContactName || null,
            hrContactEmail: data.hrContactEmail || null,
            hrContactPhone: data.hrContactPhone || null,
            minCgpa: data.minCgpa || 0.00,
            maxArrears: data.maxArrears || 999,
            eligibleCourses: data.eligibleCourses ? JSON.stringify(data.eligibleCourses) : null,
            packageDetails: data.packageDetails ? JSON.stringify(data.packageDetails) : null,
            jobRoles: data.jobRoles ? JSON.stringify(data.jobRoles) : null,
            requirements: data.requirements || null,
            status: data.status || 'Active',
            createdBy: createdBy
        };
    }

    /**
     * Prepare data for update
     */
    prepareDataForUpdate(data, updatedBy) {
        const updateData = { ...data };
        if (updatedBy) updateData.updatedBy = updatedBy;
        return updateData;
    }

    /**
     * Build WHERE clause for filtering
     */
    buildWhereClause(filters) {
        const conditions = ['status != ?'];
        const values = ['Inactive'];

        if (filters.companyType) {
            conditions.push('company_type = ?');
            values.push(filters.companyType);
        }

        if (filters.industry) {
            conditions.push('industry = ?');
            values.push(filters.industry);
        }

        if (filters.location) {
            conditions.push('location LIKE ?');
            values.push(`%${filters.location}%`);
        }

        if (filters.status) {
            conditions.push('status = ?');
            values.push(filters.status);
        }

        if (filters.search) {
            conditions.push('(company_name LIKE ? OR description LIKE ?)');
            const searchTerm = `%${filters.search}%`;
            values.push(searchTerm, searchTerm);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        return { whereClause, values };
    }

    /**
     * Format company data for response
     */
    formatCompanyData(dbRow) {
        return {
            id: dbRow.id,
            companyName: dbRow.company_name,
            companyType: dbRow.company_type,
            industry: dbRow.industry,
            location: dbRow.location,
            website: dbRow.website,
            description: dbRow.description,
            hrContactName: dbRow.hr_contact_name,
            hrContactEmail: dbRow.hr_contact_email,
            hrContactPhone: dbRow.hr_contact_phone,
            minCgpa: dbRow.min_cgpa,
            maxArrears: dbRow.max_arrears,
            eligibleCourses: dbRow.eligible_courses ? JSON.parse(dbRow.eligible_courses) : null,
            packageDetails: dbRow.package_details ? JSON.parse(dbRow.package_details) : null,
            jobRoles: dbRow.job_roles ? JSON.parse(dbRow.job_roles) : null,
            requirements: dbRow.requirements,
            status: dbRow.status,
            createdAt: dbRow.created_at,
            updatedAt: dbRow.updated_at,
            createdBy: dbRow.created_by,
            updatedBy: dbRow.updated_by
        };
    }

    /**
     * Convert camelCase to snake_case
     */
    convertToSnakeCase(str) {
        return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    }
}

module.exports = new CompanyModel();
