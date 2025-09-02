const Joi = require('joi');
const databaseManager = require('../config/database');
const logger = require('../utils/logger').createModuleLogger('StudentModel');

class StudentModel {
    constructor() {
        this.validationSchema = Joi.object({
            rollNumber: Joi.string().required().max(50).pattern(/^[A-Z0-9]+$/),
            fullName: Joi.string().required().max(255).trim(),
            firstName: Joi.string().required().max(100).trim(),
            lastName: Joi.string().required().max(100).trim(),
            gender: Joi.string().valid('Male', 'Female', 'Other').required(),
            dateOfBirth: Joi.date().max('now').required(),
            primaryMobile: Joi.string().required().pattern(/^[6-9]\d{9}$/),
            primaryEmail: Joi.string().email({ tlds: { allow: false } }).required().max(255),
            collegeEmail: Joi.string().email({ tlds: { allow: false } }).allow(null, '').max(255),
            tenthPercentage: Joi.number().min(0).max(100).precision(2).allow(null),
            twelfthPercentage: Joi.number().min(0).max(100).precision(2).allow(null),
            diplomaPercentage: Joi.number().min(0).max(100).precision(2).allow(null),
            cgpa: Joi.number().min(0).max(10).precision(2).allow(null),
            currentArrears: Joi.number().integer().min(0).default(0),
            historyOfArrears: Joi.number().integer().min(0).default(0),
            nativeAddress: Joi.string().allow(null, '').max(1000),
            presentAddress: Joi.string().allow(null, '').max(1000),
            nativeLocation: Joi.string().allow(null, '').max(255),
            fatherName: Joi.string().allow(null, '').max(255),
            fatherOccupation: Joi.string().allow(null, '').max(255),
            fatherMobile: Joi.string().allow(null, '').pattern(/^[6-9]\d{9}$/),
            motherName: Joi.string().allow(null, '').max(255),
            motherOccupation: Joi.string().allow(null, '').max(255),
            motherMobile: Joi.string().allow(null, '').pattern(/^[6-9]\d{9}$/),
            community: Joi.string().allow(null, '').max(100),
            nationality: Joi.string().default('Indian').max(100),
            admissionMode: Joi.string().valid('Merit', 'Management', 'Sports', 'NRI', 'Other').allow(null),
            firstGraduate: Joi.boolean().default(false),
            motherTongue: Joi.string().allow(null, '').max(100),
            languages: Joi.alternatives().try(
                Joi.array().items(Joi.string().trim().min(1)).allow(null),
                Joi.string().allow(null, '')
            ).allow(null),
            aadharNumber: Joi.string().allow(null, '').pattern(/^\d{12}$/),
            panNumber: Joi.string().allow(null, '').pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/),
            passportNumber: Joi.string().allow(null, '').max(20),
            gpaSem1: Joi.number().min(0).max(10).precision(2).allow(null),
            gpaSem2: Joi.number().min(0).max(10).precision(2).allow(null),
            gpaSem3: Joi.number().min(0).max(10).precision(2).allow(null),
            gpaSem4: Joi.number().min(0).max(10).precision(2).allow(null),
            gpaSem5: Joi.number().min(0).max(10).precision(2).allow(null),
            gpaSem6: Joi.number().min(0).max(10).precision(2).allow(null),
            gpaSem7: Joi.number().min(0).max(10).precision(2).allow(null),
            gpaSem8: Joi.number().min(0).max(10).precision(2).allow(null),
            leetcodeId: Joi.string().allow(null, '').max(100),
            githubId: Joi.string().allow(null, '').max(100),
            linkedinId: Joi.string().allow(null, '').max(100),
            sportsDetails: Joi.string().allow(null, '').max(1000),
            academicYear: Joi.string().default('2024-25').max(10),
            course: Joi.string().default('B.Tech').max(100),
            department: Joi.string().default('Computer Science').max(100),
            currentSemester: Joi.number().integer().min(1).max(8).allow(null),
            placementStatus: Joi.string().valid('Eligible', 'Not_Eligible', 'Placed', 'Higher_Studies', 'Entrepreneur').default('Eligible')
        });
    }

    /**
     * Validate student data
     */
    validateStudentData(data) {
        // Pre-process the data to handle languages field
        const processedData = { ...data };
        
        console.log(`🔍 Validating student data for ${processedData.rollNumber}:`, {
            originalLanguages: processedData.languages,
            languagesType: typeof processedData.languages,
            isArray: Array.isArray(processedData.languages)
        });
        
        // Handle languages field: convert string to array if needed
        if (processedData.languages) {
            if (typeof processedData.languages === 'string') {
                console.log(`🔄 Converting languages string to array: "${processedData.languages}"`);
                try {
                    // Try to parse as JSON first
                    processedData.languages = JSON.parse(processedData.languages);
                    console.log(`✅ Languages parsed as JSON:`, processedData.languages);
                } catch (e) {
                    console.log(`❌ JSON parse failed, splitting by comma:`, e.message);
                    // If not JSON, split by comma
                    processedData.languages = processedData.languages
                        .split(/[,;|&\n\r]+/)
                        .map(lang => String(lang).trim())
                        .filter(lang => lang.length > 0);
                    console.log(`🔄 Languages split result:`, processedData.languages);
                }
            }
            
            // Ensure it's an array
            if (!Array.isArray(processedData.languages)) {
                console.log(`❌ Languages is not an array, setting to null`);
                processedData.languages = null;
            } else {
                console.log(`✅ Languages is now an array:`, processedData.languages);
            }
        }
        
        // Handle null email fields
        if (processedData.primaryEmail === null || processedData.primaryEmail === '') {
            throw new Error('Primary email is required');
        }
        
        if (processedData.collegeEmail === '') {
            processedData.collegeEmail = null;
        }
        
        console.log(`🚀 Sending to Joi validation:`, {
            rollNumber: processedData.rollNumber,
            languages: processedData.languages,
            languagesType: typeof processedData.languages,
            isArray: Array.isArray(processedData.languages)
        });
        
        const { error, value } = this.validationSchema.validate(processedData, { 
            allowUnknown: false,
            stripUnknown: true,
            abortEarly: false 
        });
        
        if (error) {
            console.log(`❌ Joi validation failed:`, error.details);
            const validationErrors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
                value: detail.context?.value
            }));
            throw new Error(`Validation failed: ${JSON.stringify(validationErrors)}`);
        }
        
        console.log(`✅ Validation successful for ${value.rollNumber}`);
        return value;
    }

    /**
     * Create a new student record
     */
    async createStudent(studentData) {
        const connection = databaseManager.getConnectionStatus();
        
        try {
            // Validate data
            const validatedData = this.validateStudentData(studentData);
            
            // Check if student already exists
            const existingStudent = await this.getStudentByRollNumber(validatedData.rollNumber);
            if (existingStudent) {
                throw new Error(`Student with roll number ${validatedData.rollNumber} already exists`);
            }

            // Prepare data for insertion
            const insertData = this.prepareDataForInsertion(validatedData);
            
            let studentId = null;
            const databaseStatus = {
                cloud: false,
                local: false,
                errors: []
            };

            // Try to insert into cloud database
            if (connection.cloud) {
                try {
                    const cloudConnection = databaseManager.getCloudConnection();
                    const [result] = await cloudConnection.execute(
                        this.getInsertQuery(),
                        Object.values(insertData)
                    );
                    studentId = result.insertId;
                    databaseStatus.cloud = true;
                    logger.info(`Student ${validatedData.rollNumber} created in cloud database`, { studentId });
                } catch (cloudError) {
                    databaseStatus.errors.push(`Cloud DB: ${cloudError.message}`);
                    logger.error(`Failed to create student in cloud database: ${cloudError.message}`, { rollNumber: validatedData.rollNumber });
                }
            }
            
            // Try to insert into local database
            if (connection.local) {
                try {
                    const localConnection = databaseManager.getLocalConnection();
                    const [result] = await localConnection.execute(
                        this.getInsertQuery(),
                        Object.values(insertData)
                    );
                    if (!studentId) studentId = result.insertId; // Use local ID if cloud failed
                    databaseStatus.local = true;
                    logger.info(`Student ${validatedData.rollNumber} created in local database`, { studentId });
                } catch (localError) {
                    databaseStatus.errors.push(`Local DB: ${localError.message}`);
                    logger.error(`Failed to create student in local database: ${localError.message}`, { rollNumber: validatedData.rollNumber });
                }
            }

            // Check if at least one database operation succeeded
            if (!databaseStatus.cloud && !databaseStatus.local) {
                throw new Error(`Failed to create student in any database: ${databaseStatus.errors.join(', ')}`);
            }

            return {
                success: true,
                studentId,
                rollNumber: validatedData.rollNumber,
                message: 'Student created successfully',
                databaseStatus: {
                    cloud: databaseStatus.cloud,
                    local: databaseStatus.local,
                    errors: databaseStatus.errors.length > 0 ? databaseStatus.errors : undefined
                }
            };

        } catch (error) {
            logger.error(`Failed to create student: ${error.message}`, { studentData: studentData.rollNumber });
            throw error;
        }
    }

    /**
     * Get student by roll number
     */
    async getStudentByRollNumber(rollNumber) {
        const connection = databaseManager.getConnectionStatus();
        
        try {
            if (connection.cloud) {
                const cloudConnection = databaseManager.getCloudConnection();
                const [rows] = await cloudConnection.execute(
                    'SELECT * FROM students WHERE roll_number = ? AND is_active = 1',
                    [rollNumber]
                );
                return rows.length > 0 ? this.formatStudentData(rows[0]) : null;
            }
            
            else if (connection.local) {
                const localConnection = databaseManager.getLocalConnection();
                const [rows] = await localConnection.execute(
                    'SELECT * FROM students WHERE roll_number = ? AND is_active = 1',
                    [rollNumber]
                );
                return rows.length > 0 ? this.formatStudentData(rows[0]) : null;
            }
            return null;
        } catch (error) {
            logger.error(`Failed to get student by roll number: ${error.message}`, { rollNumber });
            throw error;
        }
    }

    /**
     * Update student information
     */
    async updateStudent(rollNumber, updateData) {
        const connection = databaseManager.getConnectionStatus();
        
        try {
            // Validate update data
            const validatedData = this.validateStudentData({ ...updateData, rollNumber });
            
            // Check if student exists
            const existingStudent = await this.getStudentByRollNumber(rollNumber);
            if (!existingStudent) {
                throw new Error(`Student with roll number ${rollNumber} not found`);
            }

            // Prepare data for update
            const updateFields = this.prepareDataForUpdate(validatedData);
            console.log(updateFields)
            if (connection.cloud) {
                const cloudConnection = databaseManager.getCloudConnection();
                const setClause = Object.keys(updateFields).map(key => `${this.convertToSnakeCase(key)} = ?`).join(', ');
                const values = [...Object.values(updateFields), rollNumber];
                
                await cloudConnection.execute(
                    `UPDATE students SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE roll_number = ?`,
                    values
                );
                
                logger.info(`Student ${rollNumber} updated successfully on cloud`);
            }
            if (connection.local) {
                const localConnection = databaseManager.getLocalConnection();
                const setClause = Object.keys(updateFields).map(key => `${this.convertToSnakeCase(key)} = ?`).join(', ');
                const values = [...Object.values(updateFields), rollNumber];
                
                await localConnection.execute(
                    `UPDATE students SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE roll_number = ?`,
                    values
                );
                
                logger.info(`Student ${rollNumber} updated successfully on local`);
            }

            return {
                success: true,
                rollNumber,
                message: 'Student updated successfully'
            };

        } catch (error) {
            logger.error(`Failed to update student: ${error.message}`, { rollNumber });
            throw error;
        }
    }

   /**
 * Get students with filtering and pagination
 */
async getStudents(filters = {}, pagination = { page: 1, limit: 50 }) {
    const connection = databaseManager.getConnectionStatus();
    let dbConnection;
    
    try {
        if (!connection.cloud) {
            throw new Error("Cloud db is not connected");
            
        }
        
    
            dbConnection = databaseManager.getCloudConnection();
        
         
        const { whereClause, values } = this.buildWhereClause(filters);
        const offset = (pagination.page - 1) * pagination.limit;
        console.log(whereClause);
        console.log(values);

        // Get total count
        const countQuery = `SELECT COUNT(*) as total FROM students ${whereClause}`;
        console.log('Count Query:', countQuery);
        //console.log('Count Values:', values);
        
        const [countResult] = await dbConnection.execute(countQuery,values);
        const total = countResult[0].total;

        // Get students
        const studentsQuery = `
            SELECT * FROM students 
            ${whereClause}
            ORDER BY created_at DESC 
        `;
        
        console.log('Students Query:', studentsQuery);
        //console.log('Students Values:', [...values, pagination.limit, offset]);
        
        const [students] = await dbConnection.execute(studentsQuery,values);

        return {
            students: students.map(student => this.formatStudentData(student)),
            total,
            page: pagination.page,
            limit: pagination.limit,
            totalPages: Math.ceil(total / pagination.limit)
        };

    } catch (error) {
        logger.error(`Failed to get students: ${error.message}`, { filters, pagination });
        throw error;
    }
}
    /**
     * Bulk create students from Excel data
     */
    async bulkCreateStudents(studentsData, batchSize = 100) {
        const connection = databaseManager.getConnectionStatus();
        
        try {
            // Use cloud database if available, otherwise fallback to local
            if (!connection.cloud && !connection.local) {
                throw new Error('No database connection available for student data storage');
            }

            const results = {
                successful: [],
                failed: [],
                total: studentsData.length,
                summary: {
                    cloudSuccess: 0,
                    localSuccess: 0,
                    bothSuccess: 0,
                    partialSuccess: 0,
                    totalFailed: 0
                }
            };

            // Process in batches
            for (let i = 0; i < studentsData.length; i += batchSize) {
                const batch = studentsData.slice(i, i + batchSize);
                
                for (const studentData of batch) {
                    try {
                        const result = await this.createStudent(studentData);
                        
                        // Count success types
                        if (result.databaseStatus.cloud && result.databaseStatus.local) {
                            results.summary.bothSuccess++;
                        } else if (result.databaseStatus.cloud || result.databaseStatus.local) {
                            results.summary.partialSuccess++;
                            if (result.databaseStatus.cloud) results.summary.cloudSuccess++;
                            if (result.databaseStatus.local) results.summary.localSuccess++;
                        }

                        results.successful.push({
                            rollNumber: studentData.rollNumber,
                            fullName: studentData.fullName,
                            primaryEmail: studentData.primaryEmail,
                            course: studentData.course,
                            department: studentData.department,
                            databaseStatus: result.databaseStatus
                        });
                    } catch (error) {
                        results.summary.totalFailed++;
                        results.failed.push({
                            rollNumber: studentData.rollNumber || 'Unknown',
                            error: error.message,
                            data: studentData
                        });
                        logger.warn(`Failed to create student in batch: ${error.message}`, { studentData });
                    }
                }
            }

            logger.info(`Bulk create completed: ${results.successful.length} successful, ${results.failed.length} failed`, results.summary);
            return results;

        } catch (error) {
            logger.error(`Bulk create students failed: ${error.message}`);
            throw error;
        }
    }

    /**
     * Delete student (soft delete)
     */
    async deleteStudent(rollNumber) {
        const connection = databaseManager.getConnectionStatus();
        
        try {
            let deletedFromCloud = false;
            let deletedFromLocal = false;
            const errors = [];

            if (connection.cloud) {
                try {
                    const cloudConnection = databaseManager.getCloudConnection();
                    await cloudConnection.execute(
                        'UPDATE students SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE roll_number = ?',
                        [rollNumber]
                    );
                    deletedFromCloud = true;
                    logger.info(`Student ${rollNumber} deleted from cloud database`);
                } catch (cloudError) {
                    errors.push(`Cloud DB: ${cloudError.message}`);
                    logger.error(`Failed to delete student from cloud database: ${cloudError.message}`, { rollNumber });
                }
            }

            if (connection.local) {
                try {
                    const localConnection = databaseManager.getLocalConnection();
                    await localConnection.execute(
                        'UPDATE students SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE roll_number = ?',
                        [rollNumber]
                    );
                    deletedFromLocal = true;
                    logger.info(`Student ${rollNumber} deleted from local database`);
                } catch (localError) {
                    errors.push(`Local DB: ${localError.message}`);
                    logger.error(`Failed to delete student from local database: ${localError.message}`, { rollNumber });
                }
            }

            if (!deletedFromCloud && !deletedFromLocal) {
                throw new Error(`Failed to delete student from any database: ${errors.join(', ')}`);
            }

            return {
                success: true,
                rollNumber,
                message: 'Student deleted successfully',
                databaseStatus: {
                    cloud: deletedFromCloud,
                    local: deletedFromLocal,
                    errors: errors.length > 0 ? errors : undefined
                }
            };

        } catch (error) {
            logger.error(`Failed to delete student: ${error.message}`, { rollNumber });
            throw error;
        }
    }

    /**
     * Get insert query for student
     */
    getInsertQuery() {
        return `
            INSERT INTO students (
                roll_number, full_name, first_name, last_name, gender, date_of_birth,
                primary_mobile, primary_email, college_email, tenth_percentage, 
                twelfth_percentage, diploma_percentage, cgpa, current_arrears, 
                history_of_arrears, native_address, present_address, native_location,
                father_name, father_occupation, father_mobile, mother_name, 
                mother_occupation, mother_mobile, community, nationality, 
                admission_mode, first_graduate, mother_tongue, languages,
                aadhar_number, pan_number, passport_number, gpa_sem_1, gpa_sem_2,
                gpa_sem_3, gpa_sem_4, gpa_sem_5, gpa_sem_6, gpa_sem_7, gpa_sem_8,
                leetcode_id, github_id, linkedin_id, sports_details, academic_year,
                course, department, current_semester, placement_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
    }

    /**
     * Prepare data for database insertion
     */
    prepareDataForInsertion(data) {
        return {
            rollNumber: data.rollNumber,
            fullName: data.fullName,
            firstName: data.firstName,
            lastName: data.lastName,
            gender: data.gender,
            dateOfBirth: data.dateOfBirth,
            primaryMobile: data.primaryMobile,
            primaryEmail: data.primaryEmail,
            collegeEmail: data.collegeEmail || null,
            tenthPercentage: data.tenthPercentage || null,
            twelfthPercentage: data.twelfthPercentage || null,
            diplomaPercentage: data.diplomaPercentage || null,
            cgpa: data.cgpa || null,
            currentArrears: data.currentArrears || 0,
            historyOfArrears: data.historyOfArrears || 0,
            nativeAddress: data.nativeAddress || null,
            presentAddress: data.presentAddress || null,
            nativeLocation: data.nativeLocation || null,
            fatherName: data.fatherName || null,
            fatherOccupation: data.fatherOccupation || null,
            fatherMobile: data.fatherMobile || null,
            motherName: data.motherName || null,
            motherOccupation: data.motherOccupation || null,
            motherMobile: data.motherMobile || null,
            community: data.community || null,
            nationality: data.nationality || 'Indian',
            admissionMode: data.admissionMode || null,
            firstGraduate: data.firstGraduate || false,
            motherTongue: data.motherTongue || null,
            languages: data.languages ? JSON.stringify(data.languages) : null,
            aadharNumber: data.aadharNumber || null,
            panNumber: data.panNumber || null,
            passportNumber: data.passportNumber || null,
            gpaSem1: data.gpaSem1 || null,
            gpaSem2: data.gpaSem2 || null,
            gpaSem3: data.gpaSem3 || null,
            gpaSem4: data.gpaSem4 || null,
            gpaSem5: data.gpaSem5 || null,
            gpaSem6: data.gpaSem6 || null,
            gpaSem7: data.gpaSem7 || null,
            gpaSem8: data.gpaSem8 || null,
            leetcodeId: data.leetcodeId || null,
            githubId: data.githubId || null,
            linkedinId: data.linkedinId || null,
            sportsDetails: data.sportsDetails || null,
            academicYear: data.academicYear,
            course: data.course,
            department: data.department,
            currentSemester: data.currentSemester || null,
            placementStatus: data.placementStatus || 'Eligible'
        };
    }

    /**
     * Prepare data for update
     */
    prepareDataForUpdate(data) {
        const updateData = { ...data };
        delete updateData.rollNumber; // Don't update roll number
        return updateData;
    }

// ...existing code...

/**
 * Build WHERE clause for filtering
 */
buildWhereClause(filters) {
    const conditions = ['is_active = 1'];
    const values = [];

    if (filters.academicYear) {
        if (Array.isArray(filters.academicYear)) {
            const placeholders = filters.academicYear.map(() => '?').join(', ');
            conditions.push(`academic_year IN (${placeholders})`);
            values.push(...filters.academicYear);
        } else {
            conditions.push('academic_year = ?');
            values.push(filters.academicYear);
        }
    }

    if (filters.course) {
        if (Array.isArray(filters.course)) {
            const placeholders = filters.course.map(() => '?').join(', ');
            conditions.push(`course IN (${placeholders})`);
            values.push(...filters.course);
        } else {
            conditions.push('course = ?');
            values.push(filters.course);
        }
    }

    if (filters.department) {
        if (Array.isArray(filters.department)) {
            const placeholders = filters.department.map(() => '?').join(', ');
            conditions.push(`department IN (${placeholders})`);
            values.push(...filters.department);
        } else {
            conditions.push('department = ?');
            values.push(filters.department);
        }
    }

    if (filters.minCgpa !== undefined && filters.minCgpa !== null) {
        conditions.push('cgpa >= ?');
        values.push(filters.minCgpa);
    }

    if (filters.maxArrears !== undefined && filters.maxArrears !== null) {
        conditions.push('current_arrears <= ?');
        values.push(filters.maxArrears);
    }

    if (filters.placementStatus) {
        conditions.push('placement_status = ?');
        values.push(filters.placementStatus);
    }

    if (filters.gender) {
        conditions.push('gender = ?');
        values.push(filters.gender);
    }

    if (filters.search) {
        conditions.push('(full_name LIKE ? OR roll_number LIKE ? OR primary_email LIKE ?)');
        const searchTerm = `%${filters.search}%`;
        values.push(searchTerm, searchTerm, searchTerm);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { whereClause, values };
}

// ...existing code...
    /**
     * Format student data for response
     */
    formatStudentData(dbRow) {
        return {
            id: dbRow.id,
            rollNumber: dbRow.roll_number,
            fullName: dbRow.full_name,
            firstName: dbRow.first_name,
            lastName: dbRow.last_name,
            gender: dbRow.gender,
            dateOfBirth: dbRow.date_of_birth,
            primaryMobile: dbRow.primary_mobile,
            primaryEmail: dbRow.primary_email,
            collegeEmail: dbRow.college_email,
            tenthPercentage: dbRow.tenth_percentage,
            twelfthPercentage: dbRow.twelfth_percentage,
            diplomaPercentage: dbRow.diploma_percentage,
            cgpa: dbRow.cgpa,
            currentArrears: dbRow.current_arrears,
            historyOfArrears: dbRow.history_of_arrears,
            nativeAddress: dbRow.native_address,
            presentAddress: dbRow.present_address,
            nativeLocation: dbRow.native_location,
            fatherName: dbRow.father_name,
            fatherOccupation: dbRow.father_occupation,
            fatherMobile: dbRow.father_mobile,
            motherName: dbRow.mother_name,
            motherOccupation: dbRow.mother_occupation,
            motherMobile: dbRow.mother_mobile,
            community: dbRow.community,
            nationality: dbRow.nationality,
            admissionMode: dbRow.admission_mode,
            firstGraduate: dbRow.first_graduate?true:false,
            motherTongue: dbRow.mother_tongue,
            languages: dbRow.languages ? JSON.parse(dbRow.languages) : null,
            aadharNumber: dbRow.aadhar_number,
            panNumber: dbRow.pan_number,
            passportNumber: dbRow.passport_number,
            gpaSem1: dbRow.gpa_sem_1,
            gpaSem2: dbRow.gpa_sem_2,
            gpaSem3: dbRow.gpa_sem_3,
            gpaSem4: dbRow.gpa_sem_4,
            gpaSem5: dbRow.gpa_sem_5,
            gpaSem6: dbRow.gpa_sem_6,
            gpaSem7: dbRow.gpa_sem_7,
            gpaSem8: dbRow.gpa_sem_8,
            leetcodeId: dbRow.leetcode_id,
            githubId: dbRow.github_id,
            linkedinId: dbRow.linkedin_id,
            sportsDetails: dbRow.sports_details,
            academicYear: dbRow.academic_year,
            course: dbRow.course,
            department: dbRow.department,
            currentSemester: dbRow.current_semester,
            placementStatus: dbRow.placement_status,
            isActive: dbRow.is_active,
            createdAt: dbRow.created_at,
            updatedAt: dbRow.updated_at
        };
    }

    /**
 * Convert camelCase to snake_case
 */
convertToSnakeCase(str) {
    // Handle special cases for GPA fields
    if (str.startsWith('gpaSem')) {
        const semNumber = str.replace('gpaSem', '');
        return `gpa_sem_${semNumber}`;
    }
    
    // Standard camelCase to snake_case conversion
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}
}

module.exports = new StudentModel();
