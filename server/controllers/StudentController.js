const StudentModel = require('../models/StudentModel');
const ExcelProcessor = require('../utils/excelProcessor');
const logger = require('../utils/logger').createModuleLogger('StudentController');
const path = require('path');
const fs = require('fs').promises;
const XLSX = require('xlsx');

class StudentController {
    /**
     * Create a new student
     */
    async createStudent(req, res) {
        try {
            const studentData = req.body;
            const result = await StudentModel.createStudent(studentData);
            
            logger.info('Student created successfully', { rollNumber: result.rollNumber });
            
            res.status(201).json({
                success: true,
                message: result.message,
                data: {
                    studentId: result.studentId,
                    rollNumber: result.rollNumber
                }
            });
        } catch (error) {
            logger.error('Failed to create student', { error: error.message, body: req.body });
            
            res.status(400).json({
                success: false,
                message: 'Failed to create student',
                error: error.message
            });
        }
    }

    /**
     * Get student by roll number
     */
    async getStudentByRollNumber(req, res) {
        try {
            const { rollNumber } = req.params;
            const student = await StudentModel.getStudentByRollNumber(rollNumber);
            
            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }

            res.json({
                success: true,
                data: student
            });
        } catch (error) {
            logger.error('Failed to get student', { error: error.message, rollNumber: req.params.rollNumber });
            
            res.status(500).json({
                success: false,
                message: 'Failed to get student',
                error: error.message
            });
        }
    }

    /**
     * Get students with filtering and pagination
     */
    async getStudents(req, res) {
        try {
            const filters = {
                rollNumber:req.query.rollNumber,
                academicYear: req.query.academicYear,
                course: req.query.course,
                department: req.query.department,
                minCgpa: req.query.minCgpa ? parseFloat(req.query.minCgpa) : undefined,
                maxArrears: req.query.maxArrears ? parseInt(req.query.maxArrears) : undefined,
                placementStatus: req.query.placementStatus,
                gender: req.query.gender,
                search: req.query.search
            };

            // Remove undefined values
            Object.keys(filters).forEach(key => {
                if (filters[key] === undefined) {
                    delete filters[key];
                }
            });

            console.log(filters);

            const pagination = {
                page: parseInt(req.query.page) || 1,
                limit: parseInt(req.query.limit) || 50
            };

            const result = await StudentModel.getStudents(filters, pagination);

            res.json({
                success: true,
                data: result.students,
                pagination: {
                    total: result.total,
                    page: result.page,
                    limit: result.limit,
                    totalPages: result.totalPages
                },
                filters: filters
            });
        } catch (error) {
            logger.error('Failed to get students', { error: error.message, query: req.query });
            
            res.status(500).json({
                success: false,
                message: 'Failed to get students',
                error: error.message
            });
        }
    }

    /**
     * Update student information
     */
    async updateStudent(req, res) {
        try {
            const { rollNumber } = req.params;
            const updateData = req.body;
            
            const result = await StudentModel.updateStudent(rollNumber, updateData);
            
            logger.info('Student updated successfully', { rollNumber });
            
            res.json({
                success: true,
                message: result.message,
                data: {
                    rollNumber: result.rollNumber
                }
            });
        } catch (error) {
            logger.error('Failed to update student', { error: error.message, rollNumber: req.params.rollNumber });
            
            res.status(400).json({
                success: false,
                message: 'Failed to update student',
                error: error.message
            });
        }
    }

    /**
     * Delete student (soft delete)
     */
    async deleteStudent(req, res) {
        try {
            const { rollNumber } = req.params;
            const result = await StudentModel.deleteStudent(rollNumber);
            
            logger.info('Student deleted successfully', { rollNumber });
            
            res.json({
                success: true,
                message: result.message,
                data: {
                    rollNumber: result.rollNumber
                }
            });
        } catch (error) {
            logger.error('Failed to delete student', { error: error.message, rollNumber: req.params.rollNumber });
            
            res.status(500).json({
                success: false,
                message: 'Failed to delete student',
                error: error.message
            });
        }
    }

    /**
     * Upload and process Excel file for student data
     */
    async uploadStudentExcel(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'No file uploaded'
                });
            }

            const filePath = req.file.path;
            
            // Extract additional data from request body
            const additionalData = {
                academicYear: req.body.academicYear,
                course: req.body.course,
                department: req.body.department
            };

            // Validate required additional data
            if (!additionalData.academicYear || !additionalData.course || !additionalData.department) {
                await fs.unlink(filePath); // Clean up uploaded file
                return res.status(400).json({
                    success: false,
                    message: 'Academic year, course, and department are required'
                });
            }

            logger.info('Processing student Excel upload', { 
                filePath, 
                originalName: req.file.originalname,
                additionalData 
            });

            // Process Excel file
            const processResult = await ExcelProcessor.processStudentExcel(filePath, additionalData);
            
            if (!processResult.success) {
                await fs.unlink(filePath);
                return res.status(400).json({
                    success: false,
                    message: 'Failed to process Excel file',
                    error: processResult.error
                });
            }

            // Bulk create students
            const bulkResult = await StudentModel.bulkCreateStudents(processResult.data);

            // Clean up uploaded file
            await fs.unlink(filePath);

            logger.info('Excel upload processing completed', {
                totalRows: processResult.totalRows,
                validRows: processResult.validRows,
                successfulCreations: bulkResult.successful.length,
                failedCreations: bulkResult.failed.length
            });

            res.json({
                success: true,
                message: 'Excel file processed successfully',
                data: {
                    fileProcessing: {
                        totalRows: processResult.totalRows,
                        validRows: processResult.validRows,
                        invalidRows: processResult.invalidRows,
                        processingErrors: processResult.errors
                    },
                    databaseOperations: {
                        successful: bulkResult.successful.length,
                        failed: bulkResult.failed.length,
                        successfulStudents: bulkResult.successful,
                        failedStudents: bulkResult.failed
                    }
                }
            });

        } catch (error) {
            logger.error('Excel upload failed', { error: error.message, file: req.file });
            
            // Clean up uploaded file on error
            if (req.file && req.file.path) {
                try {
                    await fs.unlink(req.file.path);
                } catch (cleanupError) {
                    logger.error('Failed to cleanup uploaded file', { error: cleanupError.message });
                }
            }

            res.status(500).json({
                success: false,
                message: 'Excel upload failed',
                error: error.message
            });
        }
    }

    /**
     * Update multiple students from Excel file
     */
    async updateStudentsFromExcel(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'No file uploaded'
                });
            }

            const filePath = req.file.path;
            
            logger.info('Processing student update Excel', { 
                filePath, 
                originalName: req.file.originalname 
            });

            // Process Excel file
            const processResult = await ExcelProcessor.processStudentExcel(filePath);
            
            if (!processResult.success) {
                await fs.unlink(filePath);
                return res.status(400).json({
                    success: false,
                    message: 'Failed to process Excel file',
                    error: processResult.error
                });
            }

            // Update students
            const updateResults = {
                successful: [],
                failed: [],
                total: processResult.data.length
            };

            for (const studentData of processResult.data) {
                try {
                    if (!studentData.rollNumber) {
                        throw new Error('Roll number is required for updates');
                    }

                    await StudentModel.updateStudent(studentData.rollNumber, studentData);
                    updateResults.successful.push({
                        rollNumber: studentData.rollNumber,
                        message: 'Updated successfully'
                    });
                } catch (error) {
                    updateResults.failed.push({
                        rollNumber: studentData.rollNumber || 'Unknown',
                        error: error.message,
                        data: studentData
                    });
                }
            }

            // Clean up uploaded file
            await fs.unlink(filePath);

            logger.info('Excel update processing completed', {
                totalRows: processResult.totalRows,
                successfulUpdates: updateResults.successful.length,
                failedUpdates: updateResults.failed.length
            });

            res.json({
                success: true,
                message: 'Excel file processed for updates',
                data: {
                    fileProcessing: {
                        totalRows: processResult.totalRows,
                        validRows: processResult.validRows,
                        invalidRows: processResult.invalidRows,
                        processingErrors: processResult.errors
                    },
                    updateOperations: updateResults
                }
            });

        } catch (error) {
            logger.error('Excel update failed', { error: error.message, file: req.file });
            
            // Clean up uploaded file on error
            if (req.file && req.file.path) {
                try {
                    await fs.unlink(req.file.path);
                } catch (cleanupError) {
                    logger.error('Failed to cleanup uploaded file', { error: cleanupError.message });
                }
            }

            res.status(500).json({
                success: false,
                message: 'Excel update failed',
                error: error.message
            });
        }
    }

    /**
     * Download student data template
     */
    async downloadTemplate(req, res) {
        try {
            const workbook = ExcelProcessor.generateStudentTemplate();
            
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=student_data_template.xlsx');
            
            const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
            res.send(buffer);

            logger.info('Student template downloaded');
        } catch (error) {
            logger.error('Failed to generate template', { error: error.message });
            
            res.status(500).json({
                success: false,
                message: 'Failed to generate template',
                error: error.message
            });
        }
    }

    /**
     * Get student statistics
     */
  /**
 * Get student statistics
 */
async getStudentStats(req, res) {
    try {
        // Get various statistics
        const [
            totalStudents,
            eligibleStudents,
            placedStudents,
            maleStudents,
            femaleStudents
        ] = await Promise.all([
            StudentModel.getStudents({}, { page: 1, limit: 1 }),
            StudentModel.getStudents({ placementStatus: 'Eligible' }, { page: 1, limit: 1 }),
            StudentModel.getStudents({ placementStatus: 'Placed' }, { page: 1, limit: 1 }),
            StudentModel.getStudents({ gender: 'Male' }, { page: 1, limit: 1 }),
            StudentModel.getStudents({ gender: 'Female' }, { page: 1, limit: 1 })
        ]);

        const stats = {
            totalStudents: totalStudents.total,
            eligibleStudents: eligibleStudents.total,
            placedStudents: placedStudents.total,
            unplacedStudents: totalStudents.total - placedStudents.total,
            gender: {
                male: maleStudents.total,
                female: femaleStudents.total,
                other: totalStudents.total - maleStudents.total - femaleStudents.total
            },
            placementRate: totalStudents.total > 0 ? 
                parseFloat(((placedStudents.total / totalStudents.total) * 100).toFixed(1)) : 0
        };

        logger.info('Student statistics retrieved successfully', { stats });
        
        res.json({
            success: true,
            data: stats
        });

    } catch (error) {
        logger.error('Failed to get student statistics', { error: error.message, query: req.query });
        
        res.status(500).json({
            success: false,
            message: 'Failed to get student statistics',
            error: error.message
        });
    }
}
    /**
     * Search students by multiple criteria
     */
    async searchStudents(req, res) {
        try {
            const searchCriteria = req.body;
            
            // Build advanced filters
            const filters = {};
            
            if (searchCriteria.academicYears && searchCriteria.academicYears.length > 0) {
                filters.academicYear = searchCriteria.academicYears;
            }
            
            if (searchCriteria.courses && searchCriteria.courses.length > 0) {
                filters.course = searchCriteria.courses;
            }
            
            if (searchCriteria.departments && searchCriteria.departments.length > 0) {
                filters.department = searchCriteria.departments;
            }
            
            if (searchCriteria.minCgpa !== undefined) {
                filters.minCgpa = parseFloat(searchCriteria.minCgpa);
            }
            
            if (searchCriteria.maxArrears !== undefined) {
                filters.maxArrears = parseInt(searchCriteria.maxArrears);
            }
            
            if (searchCriteria.placementStatus) {
                filters.placementStatus = searchCriteria.placementStatus;
            }
            
            if (searchCriteria.gender) {
                filters.gender = searchCriteria.gender;
            }
            
            if (searchCriteria.searchText) {
                filters.search = searchCriteria.searchText;
            }

            const pagination = {
                page: parseInt(searchCriteria.page) || 1,
                limit: parseInt(searchCriteria.limit) || 50
            };

            const result = await StudentModel.getStudents(filters, pagination);

            res.json({
                success: true,
                data: result.students,
                pagination: {
                    total: result.total,
                    page: result.page,
                    limit: result.limit,
                    totalPages: result.totalPages
                },
                searchCriteria
            });

        } catch (error) {
            logger.error('Advanced search failed', { error: error.message, searchCriteria: req.body });
            
            res.status(500).json({
                success: false,
                message: 'Advanced search failed',
                error: error.message
            });
        }
    }
}

module.exports = new StudentController();
