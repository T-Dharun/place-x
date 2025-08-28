import { useState } from 'react';
import { Plus, Upload, Download, BarChart3, Users, FileText } from 'lucide-react';
import { Button, LoadingSpinner, Alert } from '../components/ui';
import { useStudentStats, useDeleteStudent, useExportToExcel } from '../hooks/useStudents';
import StudentTable from '../components/students/StudentTable';
import StudentForm from '../components/students/StudentForm';

const StudentsPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formMode, setFormMode] = useState('create');

  const { data: statsData, isLoading: statsLoading } = useStudentStats();
  const deleteStudentMutation = useDeleteStudent();
  const exportMutation = useExportToExcel();
  const stats = statsData?.data || {};

  const handleCreateStudent = () => {
    setSelectedStudent(null);
    setFormMode('create');
    setShowForm(true);
  };

  const handleEditStudent = (student) => {
    setSelectedStudent(student);
    setFormMode('edit');
    setShowForm(true);
  };

  const handleViewStudent = (student) => {
    setSelectedStudent(student);
    setFormMode('view');
    setShowForm(true);
  };

  const handleDeleteStudent = (student) => {
    if (window.confirm(`Are you sure you want to delete ${student.fullName}?`)) {
      deleteStudentMutation.mutate(student.rollNumber);
    }
  };

  const handleExport = () => {
    exportMutation.mutate();
  };

  const handleImport = () => {
    // Navigate to import page - you can implement routing later
    console.log('Navigate to import page');
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedStudent(null);
  };

  if (statsLoading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Students</h1>
          <p className="mt-1 text-sm text-secondary-600">
            Manage student information and academic records
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Button
            variant="outline"
            onClick={handleExport}
            loading={exportMutation.isPending}
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button
            variant="outline"
            onClick={handleImport}
          >
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          <Button onClick={handleCreateStudent}>
            <Plus className="w-4 h-4 mr-2" />
            Add Student
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Total Students</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.totalStudents || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Placed Students</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.placedStudents || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Unplaced Students</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.unplacedStudents || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Placement Rate</p>
              <p className="text-2xl font-bold text-secondary-900">
                {stats.placementRate ? `${stats.placementRate.toFixed(1)}%` : '0%'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <StudentTable
        onEdit={handleEditStudent}
        onDelete={handleDeleteStudent}
        onView={handleViewStudent}
      />

      {/* Student Form Modal */}
      {showForm && (
        <StudentForm
          isOpen={showForm}
          onClose={handleCloseForm}
          student={selectedStudent}
          mode={formMode}
        />
      )}
    </div>
  );
};

export default StudentsPage;
