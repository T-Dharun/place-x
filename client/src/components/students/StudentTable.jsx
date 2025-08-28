import { useState } from 'react';
import { Search, Filter, MoreVertical, Edit, Trash2, Eye } from 'lucide-react';
import { Button, Input, Select, LoadingSpinner } from '../ui';
import { useStudents } from '../../hooks/useStudents';
import { 
  formatCGPA, 
  formatPhone,
  GENDER_OPTIONS,
  COURSE_OPTIONS,
  DEPARTMENT_OPTIONS,
  PLACEMENT_STATUS_OPTIONS 
} from '../../utils/helpers';

const StudentTable = ({ onEdit, onDelete, onView }) => {
  const [filters, setFilters] = useState({
    search: '',
    academicYear: '',
    course: '',
    department: '',
    placementStatus: '',
    gender: '',
    page: 1,
    limit: 10,
  });
  
  const [showFilters, setShowFilters] = useState(false);
  const { data, isLoading, error } = useStudents(filters);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1, // Reset to first page when filtering
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading students..." />;
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-danger-600">Error loading students: {error.message}</p>
      </div>
    );
  }

  const students = data?.data || [];
  const pagination = data?.data?.pagination || {};
console.log(students);
console.log(data.data);
  return (
    <div className="bg-white rounded-lg shadow-sm border border-secondary-200">
      {/* Header with search and filters */}
      <div className="p-6 border-b border-secondary-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search by name, roll number, email..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </Button>
          </div>
        </div>
        
        {/* Advanced Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-secondary-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Select
                label="Course"
                options={COURSE_OPTIONS}
                value={filters.course}
                onChange={(e) => handleFilterChange('course', e.target.value)}
              />
              <Select
                label="Department"
                options={DEPARTMENT_OPTIONS}
                value={filters.department}
                onChange={(e) => handleFilterChange('department', e.target.value)}
              />
              <Select
                label="Gender"
                options={GENDER_OPTIONS}
                value={filters.gender}
                onChange={(e) => handleFilterChange('gender', e.target.value)}
              />
              <Select
                label="Placement Status"
                options={PLACEMENT_STATUS_OPTIONS}
                value={filters.placementStatus}
                onChange={(e) => handleFilterChange('placementStatus', e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-secondary-200">
          <thead className="bg-secondary-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                Student
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                Course & Department
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                Academic Performance
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-secondary-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-secondary-200">
            {students.map((student) => (
              <tr key={student.rollNumber} className="hover:bg-secondary-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-primary-700 font-medium text-sm">
                          {student.firstName?.[0]}{student.lastName?.[0]}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-secondary-900">
                        {student.fullName}
                      </div>
                      <div className="text-sm text-secondary-500">
                        {student.rollNumber}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-secondary-900">{student.course}</div>
                  <div className="text-sm text-secondary-500">{student.department}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-secondary-900">
                    CGPA: {formatCGPA(student.cgpa)}
                  </div>
                  <div className="text-sm text-secondary-500">
                    Arrears: {student.currentArrears || 0}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-secondary-900">{student.primaryEmail}</div>
                  <div className="text-sm text-secondary-500">{formatPhone(student.primaryMobile)}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    student.placementStatus === 'Placed' 
                      ? 'bg-success-100 text-success-800'
                      : student.placementStatus === 'Unplaced'
                      ? 'bg-warning-100 text-warning-800'
                      : 'bg-secondary-100 text-secondary-800'
                  }`}>
                    {student.placementStatus || 'Not Set'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onView(student)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(student)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(student)}
                    >
                      <Trash2 className="w-4 h-4 text-danger-600" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="px-6 py-4 border-t border-secondary-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-secondary-700">
              Showing {((pagination.currentPage - 1) * pagination.pageSize) + 1} to{' '}
              {Math.min(pagination.currentPage * pagination.pageSize, pagination.totalRecords)} of{' '}
              {pagination.totalRecords} results
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.currentPage === 1}
                onClick={() => handlePageChange(pagination.currentPage - 1)}
              >
                Previous
              </Button>
              
              {/* Page numbers */}
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const pageNum = pagination.currentPage - 2 + i;
                if (pageNum < 1 || pageNum > pagination.totalPages) return null;
                
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === pagination.currentPage ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => handlePageChange(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.currentPage === pagination.totalPages}
                onClick={() => handlePageChange(pagination.currentPage + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentTable;
