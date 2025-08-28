import { useState, useCallback } from 'react';
import { Upload, Download, AlertCircle, CheckCircle, FileText, X, Eye } from 'lucide-react';
import { Button, Alert, LoadingSpinner, Input, Select } from '../components/ui';
import { useUploadExcel, useBulkUpdateFromExcel, useDownloadTemplate } from '../hooks/useStudents';
import { 
  validateExcelFile, 
  formatFileSize, 
  COURSE_OPTIONS, 
  DEPARTMENT_OPTIONS, 
  ACADEMIC_YEAR_OPTIONS 
} from '../utils/helpers';
import * as XLSX from 'xlsx';

const ImportExportPage = () => {
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadMode, setUploadMode] = useState('create'); // 'create' or 'update'
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  
  // Default values for missing fields in Excel
  const [defaultValues, setDefaultValues] = useState({
    academicYear: '2024-25',
    course: 'B.Tech',
    department: 'Computer Science'
  });

  const uploadMutation = useUploadExcel({
    onSuccess: (data) => {
      console.log('🎉 Upload mutation success callback triggered');
      console.log('📋 Complete response data:', data);
      
      // Log summary statistics
      if (data.data) {
        console.log('📊 Upload Statistics:');
        console.log(`  • Total rows processed: ${data.data.fileProcessing?.totalRows || 0}`);
        console.log(`  • Valid rows: ${data.data.fileProcessing?.validRows || 0}`);
        console.log(`  • Invalid rows: ${data.data.fileProcessing?.invalidRows || 0}`);
        console.log(`  • Successfully created: ${data.data.databaseOperations?.successful || 0}`);
        console.log(`  • Failed to create: ${data.data.databaseOperations?.failed || 0}`);
        
        // Log each created student in a formatted way
        if (data.data.databaseOperations?.successfulStudents) {
          console.log('\n👥 CREATED STUDENTS DETAILS:');
          console.log('='.repeat(50));
          data.data.databaseOperations.successfulStudents.forEach((student, index) => {
            console.log(`\n🎓 Student ${index + 1}:`);
            console.log(`   Roll Number: ${student.rollNumber}`);
            console.log(`   Name: ${student.fullName}`);
            console.log(`   Email: ${student.primaryEmail}`);
            console.log(`   Mobile: ${student.primaryMobile}`);
            console.log(`   Course: ${student.course}`);
            console.log(`   Department: ${student.department}`);
            console.log(`   Academic Year: ${student.academicYear}`);
            console.log(`   CGPA: ${student.cgpa || 'N/A'}`);
            console.log(`   Gender: ${student.gender}`);
            console.log(`   DOB: ${student.dateOfBirth}`);
            if (student.fatherName) console.log(`   Father: ${student.fatherName}`);
            if (student.motherName) console.log(`   Mother: ${student.motherName}`);
            console.log(`   Full Data:`, student);
          });
          console.log('='.repeat(50));
        }
      }
      
      setUploadResult(data);
      setUploadFile(null);
      setUploadProgress(0);
    },
    onError: (error) => {
      console.error('❌ Upload mutation error callback triggered');
      console.error('Error details:', error);
    }
  });
  
  const bulkUpdateMutation = useBulkUpdateFromExcel({
    onSuccess: (data) => {
      console.log('🔄 Bulk update mutation success callback triggered');
      console.log('📋 Complete response data:', data);
      
      setUploadResult(data);
      setUploadFile(null);
      setUploadProgress(0);
    },
    onError: (error) => {
      console.error('❌ Bulk update mutation error callback triggered');
      console.error('Error details:', error);
    }
  });
  
  const downloadTemplateMutation = useDownloadTemplate();

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileSelect = (file) => {
    console.log('📁 File selected:', {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: new Date(file.lastModified)
    });
    
    const validation = validateExcelFile(file);
    if (!validation.valid) {
      console.error('❌ File validation failed:', validation.error);
      alert(validation.error);
      return;
    }
    
    console.log('✅ File validation passed');
    
    setUploadFile(file);
    setUploadResult(null);
    
    // Parse Excel file for preview
    parseExcelFile(file);
  };

  const parseExcelFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (jsonData.length > 0) {
          const headers = jsonData[0];
          const rows = jsonData.slice(1, 11); // Preview first 10 rows
          
          setPreviewData({
            headers,
            rows,
            totalRows: jsonData.length - 1,
            fileName: file.name
          });
          
          console.log('� Excel Preview Data:', {
            headers,
            totalRows: jsonData.length - 1,
            previewRows: rows.length
          });
        }
      } catch (error) {
        console.error('❌ Failed to parse Excel file:', error);
        alert('Failed to parse Excel file. Please check the file format.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      console.log('📁 File input changed');
      console.log('Files list:', e.target.files);
      console.log('Selected file:', e.target.files[0]);
      
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!uploadFile) return;

    console.log('🚀 Starting file upload process');
    console.log('📁 File details:', {
      name: uploadFile.name,
      size: uploadFile.size,
      type: uploadFile.type,
      lastModified: new Date(uploadFile.lastModified)
    });
    console.log('⚙️ Default values:', defaultValues);
    console.log('📋 Upload mode:', uploadMode);

    const onProgress = (progressEvent) => {
      const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      setUploadProgress(percentCompleted);
      console.log(`📊 Upload progress: ${percentCompleted}%`);
    };

    try {
      if (uploadMode === 'create') {
        console.log('➕ Creating new students...');
        const result = await uploadMutation.mutateAsync({ 
          file: uploadFile, 
          additionalData: defaultValues,
          onProgress 
        });
        console.log('✅ Upload result:', result);
        
        // Log detailed student information
        if (result.data) {
          console.log('📊 Processing summary:', result.data);
          
          if (result.data.databaseOperations?.successfulStudents) {
            console.log('👥 Successfully created students:', result.data.databaseOperations.successfulStudents);
            result.data.databaseOperations.successfulStudents.forEach((student, index) => {
              console.log(`👤 Student ${index + 1}:`, {
                rollNumber: student.rollNumber,
                fullName: student.fullName,
                email: student.primaryEmail,
                mobile: student.primaryMobile,
                course: student.course,
                department: student.department,
                academicYear: student.academicYear,
                cgpa: student.cgpa,
                completeData: student
              });
            });
          }
          
          if (result.data.databaseOperations?.failedStudents) {
            console.log('❌ Failed students:', result.data.databaseOperations.failedStudents);
          }
          
          if (result.data.fileProcessing?.processingErrors) {
            console.log('⚠️ Processing errors:', result.data.fileProcessing.processingErrors);
          }
        }
      } else {
        console.log('🔄 Updating existing students...');
        const result = await bulkUpdateMutation.mutateAsync({ 
          file: uploadFile, 
          additionalData: defaultValues,
          onProgress 
        });
        console.log('✅ Update result:', result);
      }
    } catch (error) {
      console.error('❌ Upload error:', error);
      console.error('📋 Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
    }
  };

  const clearFile = () => {
    setUploadFile(null);
    setUploadProgress(0);
    setUploadResult(null);
    setPreviewData(null);
    setShowPreview(false);
  };

  const isUploading = uploadMutation.isPending || bulkUpdateMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Import & Export</h1>
        <p className="mt-1 text-sm text-secondary-600">
          Manage student data through Excel files
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Import Section */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Import Student Data</h2>
            
            {/* Upload Mode Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Import Mode
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="create"
                    checked={uploadMode === 'create'}
                    onChange={(e) => setUploadMode(e.target.value)}
                    className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-secondary-300"
                  />
                  <span className="ml-2 text-sm text-secondary-700">Create New Students</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="update"
                    checked={uploadMode === 'update'}
                    onChange={(e) => setUploadMode(e.target.value)}
                    className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-secondary-300"
                  />
                  <span className="ml-2 text-sm text-secondary-700">Update Existing Students</span>
                </label>
              </div>
            </div>

            {/* Default Values Configuration */}
            <div className="mb-6 p-4 bg-secondary-50 rounded-lg">
              <h3 className="text-sm font-medium text-secondary-900 mb-3">
                Default Values (for fields not in Excel)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Select
                  label="Academic Year"
                  value={defaultValues.academicYear}
                  onChange={(value) => setDefaultValues(prev => ({ ...prev, academicYear: value }))}
                  options={ACADEMIC_YEAR_OPTIONS}
                  className="text-sm"
                />
                <Select
                  label="Course"
                  value={defaultValues.course}
                  onChange={(value) => setDefaultValues(prev => ({ ...prev, course: value }))}
                  options={COURSE_OPTIONS}
                  className="text-sm"
                />
                <Select
                  label="Department"
                  value={defaultValues.department}
                  onChange={(value) => setDefaultValues(prev => ({ ...prev, department: value }))}
                  options={DEPARTMENT_OPTIONS}
                  className="text-sm"
                />
              </div>
              <p className="text-xs text-secondary-500 mt-2">
                These values will be used for all students in the Excel file
              </p>
            </div>

            {/* File Upload Area */}
            <div
              className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
                dragActive
                  ? 'border-primary-400 bg-primary-50'
                  : 'border-secondary-300 hover:border-secondary-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isUploading}
              />
              
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-secondary-400" />
                <div className="mt-4">
                  <label className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-secondary-900">
                      Drop your Excel file here, or{' '}
                      <span className="text-primary-600">browse</span>
                    </span>
                  </label>
                  <p className="mt-2 text-xs text-secondary-500">
                    Supports .xlsx and .xls files up to 10MB
                  </p>
                </div>
              </div>
            </div>

            {/* Selected File */}
            {uploadFile && (
              <div className="mt-4 p-4 bg-secondary-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-8 h-8 text-primary-600" />
                    <div>
                      <p className="text-sm font-medium text-secondary-900">{uploadFile.name}</p>
                      <p className="text-xs text-secondary-500">{formatFileSize(uploadFile.size)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {previewData && (
                      <button
                        onClick={() => setShowPreview(!showPreview)}
                        className="flex items-center space-x-1 px-3 py-1 text-xs font-medium text-primary-600 bg-primary-50 rounded-md hover:bg-primary-100 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span>{showPreview ? 'Hide Preview' : 'Show Preview'}</span>
                      </button>
                    )}
                    <button
                      onClick={clearFile}
                      className="text-secondary-400 hover:text-secondary-600"
                      disabled={isUploading}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Excel Preview */}
                {showPreview && previewData && (
                  <div className="mt-4 bg-white rounded-lg border border-secondary-200 overflow-hidden">
                    <div className="px-4 py-3 bg-secondary-50 border-b border-secondary-200">
                      <h4 className="text-sm font-medium text-secondary-900">
                        Excel Preview - First 10 rows ({previewData.totalRows} total rows)
                      </h4>
                    </div>
                    <div className="overflow-x-auto max-h-96">
                      <table className="min-w-full divide-y divide-secondary-200">
                        <thead className="bg-secondary-50">
                          <tr>
                            {previewData.headers.map((header, index) => (
                              <th
                                key={index}
                                className="px-3 py-2 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider whitespace-nowrap"
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-secondary-200">
                          {previewData.rows.map((row, rowIndex) => (
                            <tr key={rowIndex} className="hover:bg-secondary-50">
                              {previewData.headers.map((_, colIndex) => (
                                <td
                                  key={colIndex}
                                  className="px-3 py-2 text-xs text-secondary-900 whitespace-nowrap"
                                >
                                  {row[colIndex] || '-'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="px-4 py-3 bg-secondary-50 border-t border-secondary-200">
                      <p className="text-xs text-secondary-600">
                        Preview shows the first 10 rows. All {previewData.totalRows} rows will be processed during upload.
                      </p>
                    </div>
                  </div>
                )}

                {/* Upload Progress */}
                {isUploading && (
                  <div className="mt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-secondary-600">Uploading...</span>
                      <span className="text-secondary-600">{uploadProgress}%</span>
                    </div>
                    <div className="mt-2 bg-secondary-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Upload Button */}
                {!isUploading && (
                  <div className="mt-4">
                    <Button
                      onClick={handleUpload}
                      loading={isUploading}
                      className="w-full"
                    >
                      {uploadMode === 'create' ? 'Import Students' : 'Update Students'}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Upload Result */}
            {uploadResult && (
              <div className="mt-4">
                {uploadResult.success ? (
                  <div className="space-y-4">
                    <Alert
                      type="success"
                      title="Upload Successful"
                      message={uploadResult.message}
                    />
                    
                    {/* Processing Summary */}
                    {uploadResult.data && (
                      <div className="bg-secondary-50 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-secondary-900 mb-3">Processing Summary</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                          {uploadResult.data.fileProcessing && (
                            <>
                              <div className="bg-white rounded-lg p-3">
                                <div className="text-xl font-bold text-secondary-900">
                                  {uploadResult.data.fileProcessing.totalRows}
                                </div>
                                <div className="text-xs text-secondary-600">Total Rows</div>
                              </div>
                              <div className="bg-white rounded-lg p-3">
                                <div className="text-xl font-bold text-success-600">
                                  {uploadResult.data.databaseOperations?.successful || 0}
                                </div>
                                <div className="text-xs text-secondary-600">Successfully Created</div>
                              </div>
                              <div className="bg-white rounded-lg p-3">
                                <div className="text-xl font-bold text-danger-600">
                                  {uploadResult.data.databaseOperations?.failed || 0}
                                </div>
                                <div className="text-xs text-secondary-600">Failed</div>
                              </div>
                              <div className="bg-white rounded-lg p-3">
                                <div className="text-xl font-bold text-warning-600">
                                  {uploadResult.data.fileProcessing.invalidRows || 0}
                                </div>
                                <div className="text-xs text-secondary-600">Invalid Rows</div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Successfully Created Students Table */}
                    {uploadResult.data?.databaseOperations?.successfulStudents && 
                     uploadResult.data.databaseOperations.successfulStudents.length > 0 && (
                      <div className="bg-white border border-secondary-200 rounded-lg overflow-hidden">
                        <div className="px-4 py-3 bg-success-50 border-b border-success-200">
                          <h4 className="text-sm font-medium text-success-900">
                            Successfully Created Students ({uploadResult.data.databaseOperations.successfulStudents.length})
                          </h4>
                        </div>
                        <div className="overflow-x-auto max-h-96">
                          <table className="min-w-full divide-y divide-secondary-200">
                            <thead className="bg-secondary-50">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-secondary-500 uppercase">
                                  Roll Number
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-secondary-500 uppercase">
                                  Full Name
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-secondary-500 uppercase">
                                  Email
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-secondary-500 uppercase">
                                  Course
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-secondary-500 uppercase">
                                  Department
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-secondary-200">
                              {uploadResult.data.databaseOperations.successfulStudents.map((student, index) => (
                                <tr key={index} className="hover:bg-secondary-50">
                                  <td className="px-4 py-3 text-sm font-medium text-secondary-900">
                                    {student.rollNumber}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-secondary-700">
                                    {student.fullName}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-secondary-700">
                                    {student.primaryEmail}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-secondary-700">
                                    {student.course}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-secondary-700">
                                    {student.department}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Failed Students */}
                    {uploadResult.data?.databaseOperations?.failedStudents && 
                     uploadResult.data.databaseOperations.failedStudents.length > 0 && (
                      <div className="bg-white border border-danger-200 rounded-lg overflow-hidden">
                        <div className="px-4 py-3 bg-danger-50 border-b border-danger-200">
                          <h4 className="text-sm font-medium text-danger-900">
                            Failed to Create ({uploadResult.data.databaseOperations.failedStudents.length})
                          </h4>
                        </div>
                        <div className="p-4 space-y-2 max-h-48 overflow-y-auto">
                          {uploadResult.data.databaseOperations.failedStudents.map((failure, index) => (
                            <div key={index} className="text-sm bg-danger-50 p-2 rounded">
                              <span className="font-medium text-danger-900">
                                {failure.rollNumber || 'Unknown'}:
                              </span>
                              <span className="text-danger-700 ml-2">{failure.error}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Processing Errors */}
                    {uploadResult.data?.fileProcessing?.processingErrors && 
                     uploadResult.data.fileProcessing.processingErrors.length > 0 && (
                      <div className="bg-white border border-warning-200 rounded-lg overflow-hidden">
                        <div className="px-4 py-3 bg-warning-50 border-b border-warning-200">
                          <h4 className="text-sm font-medium text-warning-900">
                            Excel Processing Errors ({uploadResult.data.fileProcessing.processingErrors.length})
                          </h4>
                        </div>
                        <div className="p-4 space-y-2 max-h-48 overflow-y-auto">
                          {uploadResult.data.fileProcessing.processingErrors.map((error, index) => (
                            <div key={index} className="text-sm bg-warning-50 p-2 rounded">
                              <span className="font-medium text-warning-900">Row {error.row}:</span>
                              <span className="text-warning-700 ml-2">{error.error}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Alert
                    type="error"
                    title="Upload Failed"
                    message={uploadResult.message || 'Failed to process the Excel file'}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Export & Templates Section */}
        <div className="space-y-6">
          {/* Download Template */}
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Excel Template</h2>
            <p className="text-sm text-secondary-600 mb-4">
              Download the Excel template with the correct format and column headers for importing student data.
            </p>
            <Button
              variant="outline"
              onClick={() => downloadTemplateMutation.mutate()}
              loading={downloadTemplateMutation.isPending}
              className="w-full"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Template
            </Button>
          </div>

          {/* Export Data */}
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Export Student Data</h2>
            <p className="text-sm text-secondary-600 mb-4">
              Export all student records to an Excel file for backup or external processing.
            </p>
            <div className="space-y-3">
              <Button
                variant="outline"
                onClick={() => {/* Handle export all */}}
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Export All Students
              </Button>
              <Button
                variant="outline"
                onClick={() => {/* Handle export filtered */}}
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Export with Current Filters
              </Button>
            </div>
          </div>

          {/* Import Guidelines */}
          <div className="bg-primary-50 rounded-lg border border-primary-200 p-6">
            <h3 className="text-lg font-medium text-primary-900 mb-4">Import Guidelines</h3>
            <div className="space-y-3 text-sm text-primary-800">
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 mt-0.5 text-primary-600" />
                <span>Use the provided Excel template with the exact headers provided</span>
              </div>
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 mt-0.5 text-primary-600" />
                <span>Configure default values for Academic Year, Course, and Department above</span>
              </div>
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 mt-0.5 text-primary-600" />
                <span>Required fields: Full Name, Roll Number, Gender, Primary Mobile, Primary Email</span>
              </div>
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 mt-0.5 text-primary-600" />
                <span>Roll numbers must be unique across the system</span>
              </div>
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 mt-0.5 text-primary-600" />
                <span>Phone numbers should be 10-digit Indian mobile numbers</span>
              </div>
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 mt-0.5 text-primary-600" />
                <span>Email addresses must be valid format</span>
              </div>
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 mt-0.5 text-warning-600" />
                <span>File size should not exceed 10MB</span>
              </div>
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 mt-0.5 text-warning-600" />
                <span>Fields missing from Excel (Course, Department, Academic Year) will use default values</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportExportPage;
