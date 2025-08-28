const Joi = require('joi');
const databaseManager = require('../config/database');
const StudentModel = require('./StudentModel');
const CompanyModel = require('./CompanyModel');
const logger = require('../utils/logger').createModuleLogger('StudentCompanyMappingModel');

class StudentCompanyMappingModel {
    constructor() {
        this.validationSchema = Joi.object({
            studentRollNumber: Joi.string().required().max(50).pattern(/^[A-Z0-9]+$/),
            companyId: Joi.number().integer().positive().required(),
            applicationStatus: Joi.string().valid(
                'Applied', 'Shortlisted', 'Interview_Scheduled', 'Selected', 'Rejected', 'Withdrawn'
            ).default('Applied'),
            appliedDate: Joi.date().default(() => new Date()),
            interviewDate: Joi.date().allow(null),
            interviewType: Joi.string().valid(
                'Technical', 'HR', 'Group_Discussion', 'Case_Study', 'Final'
            ).allow(null),
            interviewFeedback: Joi.string().allow(null, '').max(1000),
            selectionStatus: Joi.string().valid('Pending', 'Selected', 'Rejected').default('Pending'),
            offerDetails: Joi.object().allow(null),
            notes: Joi.string().allow(null, '').max(1000)
        });
    }

    /**
     * Validate mapping data
     */
    validateMappingData(data) {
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
     * Create student-company mapping
     */
    async createMapping(mappingData, createdBy = null) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                throw new Error('Local database connection not available');
            }

            // Validate data
            const validatedData = this.validateMappingData(mappingData);

            // Verify student exists
            const student = await StudentModel.getStudentByRollNumber(validatedData.studentRollNumber);
            if (!student) {
                throw new Error(`Student with roll number ${validatedData.studentRollNumber} not found`);
            }

            // Verify company exists
            const company = await CompanyModel.getCompanyById(validatedData.companyId);
            if (!company) {
                throw new Error(`Company with ID ${validatedData.companyId} not found`);
            }

            // Check if mapping already exists
            const existingMapping = await this.getMappingByStudentAndCompany(
                validatedData.studentRollNumber, 
                validatedData.companyId
            );
            if (existingMapping) {
                throw new Error(`Mapping already exists for student ${validatedData.studentRollNumber} and company ${company.companyName}`);
            }

            // Check eligibility
            const eligibilityCheck = this.checkEligibility(student, company);
            if (!eligibilityCheck.eligible) {
                logger.warn(`Student ${validatedData.studentRollNumber} may not be eligible for company ${company.companyName}`, {
                    reasons: eligibilityCheck.reasons
                });
            }

            // Prepare data for insertion
            const insertData = this.prepareDataForInsertion(validatedData, createdBy);

            const localConnection = databaseManager.getLocalConnection();
            const [result] = await localConnection.execute(
                this.getInsertQuery(),
                Object.values(insertData)
            );

            const mappingId = result.insertId;
            logger.info(`Mapping created for student ${validatedData.studentRollNumber} and company ${company.companyName}`, { mappingId });

            return {
                success: true,
                mappingId,
                studentRollNumber: validatedData.studentRollNumber,
                companyName: company.companyName,
                eligibilityWarnings: eligibilityCheck.eligible ? null : eligibilityCheck.reasons,
                message: 'Student-company mapping created successfully'
            };

        } catch (error) {
            logger.error(`Failed to create mapping: ${error.message}`, { mappingData });
            throw error;
        }
    }

    /**
     * Get mapping by student and company
     */
    async getMappingByStudentAndCompany(studentRollNumber, companyId) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                return null;
            }

            const localConnection = databaseManager.getLocalConnection();
            const [rows] = await localConnection.execute(
                'SELECT * FROM student_company_mappings WHERE student_roll_number = ? AND company_id = ?',
                [studentRollNumber, companyId]
            );

            return rows.length > 0 ? this.formatMappingData(rows[0]) : null;
        } catch (error) {
            logger.error(`Failed to get mapping: ${error.message}`, { studentRollNumber, companyId });
            throw error;
        }
    }

    /**
     * Get mappings for a student
     */
    async getMappingsByStudent(studentRollNumber, pagination = { page: 1, limit: 50 }) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                return { mappings: [], total: 0 };
            }

            const localConnection = databaseManager.getLocalConnection();
            const offset = (pagination.page - 1) * pagination.limit;

            // Get total count
            const [countResult] = await localConnection.execute(
                'SELECT COUNT(*) as total FROM student_company_mappings WHERE student_roll_number = ?',
                [studentRollNumber]
            );
            const total = countResult[0].total;

            // Get mappings with company details
            const mappingsQuery = `
                SELECT scm.*, c.company_name, c.company_type, c.location
                FROM student_company_mappings scm
                JOIN companies c ON scm.company_id = c.id
                WHERE scm.student_roll_number = ?
                ORDER BY scm.applied_date DESC
                LIMIT ? OFFSET ?
            `;
            const [mappings] = await localConnection.execute(mappingsQuery, [studentRollNumber, pagination.limit, offset]);

            return {
                mappings: mappings.map(mapping => this.formatMappingWithCompanyData(mapping)),
                total,
                page: pagination.page,
                limit: pagination.limit,
                totalPages: Math.ceil(total / pagination.limit)
            };

        } catch (error) {
            logger.error(`Failed to get mappings for student: ${error.message}`, { studentRollNumber });
            throw error;
        }
    }

    /**
     * Get mappings for a company
     */
    async getMappingsByCompany(companyId, filters = {}, pagination = { page: 1, limit: 50 }) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                return { mappings: [], total: 0 };
            }

            const localConnection = databaseManager.getLocalConnection();
            const { whereClause, values } = this.buildCompanyMappingsWhereClause(companyId, filters);
            const offset = (pagination.page - 1) * pagination.limit;

            // Get total count
            const countQuery = `SELECT COUNT(*) as total FROM student_company_mappings ${whereClause}`;
            const [countResult] = await localConnection.execute(countQuery, values);
            const total = countResult[0].total;

            // Get mappings
            const mappingsQuery = `
                SELECT scm.*
                FROM student_company_mappings scm
                ${whereClause}
                ORDER BY scm.applied_date DESC
                LIMIT ? OFFSET ?
            `;
            const [mappings] = await localConnection.execute(mappingsQuery, [...values, pagination.limit, offset]);

            return {
                mappings: mappings.map(mapping => this.formatMappingData(mapping)),
                total,
                page: pagination.page,
                limit: pagination.limit,
                totalPages: Math.ceil(total / pagination.limit)
            };

        } catch (error) {
            logger.error(`Failed to get mappings for company: ${error.message}`, { companyId });
            throw error;
        }
    }

    /**
     * Update mapping
     */
    async updateMapping(mappingId, updateData, updatedBy = null) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                throw new Error('Local database connection not available');
            }

            // Validate update data
            const validatedData = this.validateMappingData({ ...updateData, studentRollNumber: 'TEMP', companyId: 1 });
            delete validatedData.studentRollNumber;
            delete validatedData.companyId;

            // Prepare data for update
            const updateFields = this.prepareDataForUpdate(validatedData, updatedBy);

            const localConnection = databaseManager.getLocalConnection();
            const setClause = Object.keys(updateFields).map(key => `${this.convertToSnakeCase(key)} = ?`).join(', ');
            const values = [...Object.values(updateFields), mappingId];

            await localConnection.execute(
                `UPDATE student_company_mappings SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
                values
            );

            logger.info(`Mapping ${mappingId} updated successfully`);

            return {
                success: true,
                mappingId,
                message: 'Mapping updated successfully'
            };

        } catch (error) {
            logger.error(`Failed to update mapping: ${error.message}`, { mappingId });
            throw error;
        }
    }

    /**
     * Bulk create mappings from Excel data
     */
    async bulkCreateMappings(mappingsData, createdBy = null) {
        const connection = databaseManager.getConnectionStatus();

        try {
            if (!connection.local) {
                throw new Error('Local database connection not available');
            }

            const results = {
                successful: [],
                failed: [],
                total: mappingsData.length
            };

            for (const mappingData of mappingsData) {
                try {
                    // Find company by name
                    const company = await CompanyModel.getCompanyByName(mappingData.companyName);
                    if (!company) {
                        throw new Error(`Company ${mappingData.companyName} not found`);
                    }

                    const fullMappingData = {
                        studentRollNumber: mappingData.rollNumber,
                        companyId: company.id,
                        applicationStatus: mappingData.applicationStatus || 'Applied',
                        notes: mappingData.notes || null
                    };

                    const result = await this.createMapping(fullMappingData, createdBy);
                    results.successful.push({
                        rollNumber: mappingData.rollNumber,
                        companyName: mappingData.companyName,
                        ...result
                    });
                } catch (error) {
                    results.failed.push({
                        rollNumber: mappingData.rollNumber || 'Unknown',
                        companyName: mappingData.companyName || 'Unknown',
                        error: error.message,
                        data: mappingData
                    });
                }
            }

            logger.info(`Bulk mapping completed: ${results.successful.length} successful, ${results.failed.length} failed`);
            return results;

        } catch (error) {
            logger.error(`Bulk create mappings failed: ${error.message}`);
            throw error;
        }
    }

    /**
     * Check student eligibility for company
     */
    checkEligibility(student, company) {
        const reasons = [];
        let eligible = true;

        // Check CGPA requirement
        if (student.cgpa && company.minCgpa && student.cgpa < company.minCgpa) {
            reasons.push(`CGPA ${student.cgpa} is below minimum requirement of ${company.minCgpa}`);
            eligible = false;
        }

        // Check arrears requirement
        if (student.currentArrears > company.maxArrears) {
            reasons.push(`Current arrears ${student.currentArrears} exceeds maximum allowed ${company.maxArrears}`);
            eligible = false;
        }

        // Check course eligibility
        if (company.eligibleCourses && company.eligibleCourses.length > 0) {
            if (!company.eligibleCourses.includes(student.course)) {
                reasons.push(`Course ${student.course} is not in eligible courses list`);
                eligible = false;
            }
        }

        return { eligible, reasons };
    }

    /**
     * Get insert query
     */
    getInsertQuery() {
        return `
            INSERT INTO student_company_mappings (
                student_roll_number, company_id, application_status, applied_date,
                interview_date, interview_type, interview_feedback, selection_status,
                offer_details, notes, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
    }

    /**
     * Prepare data for insertion
     */
    prepareDataForInsertion(data, createdBy) {
        return {
            studentRollNumber: data.studentRollNumber,
            companyId: data.companyId,
            applicationStatus: data.applicationStatus || 'Applied',
            appliedDate: data.appliedDate || new Date(),
            interviewDate: data.interviewDate || null,
            interviewType: data.interviewType || null,
            interviewFeedback: data.interviewFeedback || null,
            selectionStatus: data.selectionStatus || 'Pending',
            offerDetails: data.offerDetails ? JSON.stringify(data.offerDetails) : null,
            notes: data.notes || null,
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
     * Build WHERE clause for company mappings
     */
    buildCompanyMappingsWhereClause(companyId, filters) {
        const conditions = ['company_id = ?'];
        const values = [companyId];

        if (filters.applicationStatus) {
            conditions.push('application_status = ?');
            values.push(filters.applicationStatus);
        }

        if (filters.selectionStatus) {
            conditions.push('selection_status = ?');
            values.push(filters.selectionStatus);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        return { whereClause, values };
    }

    /**
     * Format mapping data
     */
    formatMappingData(dbRow) {
        return {
            id: dbRow.id,
            studentRollNumber: dbRow.student_roll_number,
            companyId: dbRow.company_id,
            applicationStatus: dbRow.application_status,
            appliedDate: dbRow.applied_date,
            interviewDate: dbRow.interview_date,
            interviewType: dbRow.interview_type,
            interviewFeedback: dbRow.interview_feedback,
            selectionStatus: dbRow.selection_status,
            offerDetails: dbRow.offer_details ? JSON.parse(dbRow.offer_details) : null,
            notes: dbRow.notes,
            createdAt: dbRow.created_at,
            updatedAt: dbRow.updated_at,
            createdBy: dbRow.created_by,
            updatedBy: dbRow.updated_by
        };
    }

    /**
     * Format mapping data with company information
     */
    formatMappingWithCompanyData(dbRow) {
        const mapping = this.formatMappingData(dbRow);
        mapping.company = {
            name: dbRow.company_name,
            type: dbRow.company_type,
            location: dbRow.location
        };
        return mapping;
    }

    /**
     * Convert camelCase to snake_case
     */
    convertToSnakeCase(str) {
        return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    }
}

module.exports = new StudentCompanyMappingModel();
