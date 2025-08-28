import { useState } from 'react';
import { Search, Filter, Download } from 'lucide-react';
import { Button, Input, Select, LoadingSpinner, Alert } from '../components/ui';
import { useSearchStudents } from '../hooks/useStudents';
import { 
  GENDER_OPTIONS,
  COURSE_OPTIONS,
  DEPARTMENT_OPTIONS,
  PLACEMENT_STATUS_OPTIONS,
  formatCGPA,
  formatPhone,
  formatPercentage 
} from '../utils/helpers';

const AdvancedSearchPage = () => {
  const [searchCriteria, setSearchCriteria] = useState({
    searchText: '',
    course: '',
    department: '',
    academicYear: '',
    gender: '',
    placementStatus: '',
    minCgpa: '',
    maxCgpa: '',
    minTenthPercentage: '',
    maxTenthPercentage: '',
    minTwelfthPercentage: '',
    maxTwelfthPercentage: '',
    maxCurrentArrears: '',
    minAge: '',
    maxAge: '',
    community: '',
    admissionMode: '',
    hasArrearHistory: '',
    skills: [],
  });

  const [searchResults, setSearchResults] = useState(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const searchMutation = useSearchStudents({
    onSuccess: (data) => {
      setSearchResults(data);
    }
  });

  const handleInputChange = (field, value) => {
    setSearchCriteria(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    
    // Filter out empty values
    const filteredCriteria = Object.entries(searchCriteria).reduce((acc, [key, value]) => {
      if (value !== '' && value !== null && value !== undefined && 
          !(Array.isArray(value) && value.length === 0)) {
        acc[key] = value;
      }
      return acc;
    }, {});

    searchMutation.mutate(filteredCriteria);
  };

  const clearFilters = () => {
    setSearchCriteria({
      searchText: '',
      course: '',
      department: '',
      academicYear: '',
      gender: '',
      placementStatus: '',
      minCgpa: '',
      maxCgpa: '',
      minTenthPercentage: '',
      maxTenthPercentage: '',
      minTwelfthPercentage: '',
      maxTwelfthPercentage: '',
      maxCurrentArrears: '',
      minAge: '',
      maxAge: '',
      community: '',
      admissionMode: '',
      hasArrearHistory: '',
      skills: [],
    });
    setSearchResults(null);
  };

  const exportResults = () => {
    if (!searchResults?.data?.students) return;
    
    // Convert results to CSV and download
    const headers = ['Roll Number', 'Name', 'Course', 'Department', 'CGPA', 'Email', 'Mobile'];
    const csvContent = [
      headers.join(','),
      ...searchResults.data.students.map(student => [
        student.rollNumber,
        `"${student.fullName}"`,
        student.course,
        student.department,
        student.cgpa || '',
        student.primaryEmail,
        student.primaryMobile
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `search_results_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Advanced Search</h1>
          <p className="mt-1 text-sm text-secondary-600">
            Search and filter students with advanced criteria
          </p>
        </div>
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
        <form onSubmit={handleSearch} className="space-y-6">
          {/* Basic Search */}
          <div className="flex flex-col lg:flex-row lg:items-end gap-4">
            <div className="flex-1">
              <Input
                label="Search Text"
                placeholder="Search by name, roll number, email, etc."
                value={searchCriteria.searchText}
                onChange={(e) => handleInputChange('searchText', e.target.value)}
              />
            </div>
            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                {showAdvancedFilters ? 'Hide' : 'Show'} Advanced Filters
              </Button>
              <Button type="submit" loading={searchMutation.isPending}>
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="pt-6 border-t border-secondary-200">
              <h3 className="text-lg font-medium text-secondary-900 mb-4">Advanced Filters</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Basic Info Filters */}
                <Select
                  label="Course"
                  options={COURSE_OPTIONS}
                  value={searchCriteria.course}
                  onChange={(e) => handleInputChange('course', e.target.value)}
                />
                <Select
                  label="Department"
                  options={DEPARTMENT_OPTIONS}
                  value={searchCriteria.department}
                  onChange={(e) => handleInputChange('department', e.target.value)}
                />
                <Input
                  label="Academic Year"
                  placeholder="e.g., 2024-25"
                  value={searchCriteria.academicYear}
                  onChange={(e) => handleInputChange('academicYear', e.target.value)}
                />
                <Select
                  label="Gender"
                  options={GENDER_OPTIONS}
                  value={searchCriteria.gender}
                  onChange={(e) => handleInputChange('gender', e.target.value)}
                />
                <Select
                  label="Placement Status"
                  options={PLACEMENT_STATUS_OPTIONS}
                  value={searchCriteria.placementStatus}
                  onChange={(e) => handleInputChange('placementStatus', e.target.value)}
                />
                <Input
                  label="Community"
                  value={searchCriteria.community}
                  onChange={(e) => handleInputChange('community', e.target.value)}
                />

                {/* Academic Performance Filters */}
                <Input
                  label="Min CGPA"
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={searchCriteria.minCgpa}
                  onChange={(e) => handleInputChange('minCgpa', e.target.value)}
                />
                <Input
                  label="Max CGPA"
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={searchCriteria.maxCgpa}
                  onChange={(e) => handleInputChange('maxCgpa', e.target.value)}
                />
                <Input
                  label="Max Current Arrears"
                  type="number"
                  min="0"
                  value={searchCriteria.maxCurrentArrears}
                  onChange={(e) => handleInputChange('maxCurrentArrears', e.target.value)}
                />

                {/* 10th Percentage Range */}
                <Input
                  label="Min 10th Percentage"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={searchCriteria.minTenthPercentage}
                  onChange={(e) => handleInputChange('minTenthPercentage', e.target.value)}
                />
                <Input
                  label="Max 10th Percentage"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={searchCriteria.maxTenthPercentage}
                  onChange={(e) => handleInputChange('maxTenthPercentage', e.target.value)}
                />

                {/* 12th Percentage Range */}
                <Input
                  label="Min 12th Percentage"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={searchCriteria.minTwelfthPercentage}
                  onChange={(e) => handleInputChange('minTwelfthPercentage', e.target.value)}
                />
                <Input
                  label="Max 12th Percentage"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={searchCriteria.maxTwelfthPercentage}
                  onChange={(e) => handleInputChange('maxTwelfthPercentage', e.target.value)}
                />

                {/* Age Range */}
                <Input
                  label="Min Age"
                  type="number"
                  min="18"
                  max="30"
                  value={searchCriteria.minAge}
                  onChange={(e) => handleInputChange('minAge', e.target.value)}
                />
                <Input
                  label="Max Age"
                  type="number"
                  min="18"
                  max="30"
                  value={searchCriteria.maxAge}
                  onChange={(e) => handleInputChange('maxAge', e.target.value)}
                />

                {/* Arrear History */}
                <Select
                  label="Has Arrear History"
                  options={[
                    { value: 'true', label: 'Yes' },
                    { value: 'false', label: 'No' }
                  ]}
                  value={searchCriteria.hasArrearHistory}
                  onChange={(e) => handleInputChange('hasArrearHistory', e.target.value)}
                />
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <Button type="button" variant="outline" onClick={clearFilters}>
                  Clear All Filters
                </Button>
                <Button type="submit" loading={searchMutation.isPending}>
                  <Search className="w-4 h-4 mr-2" />
                  Apply Filters
                </Button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Search Results */}
      {searchMutation.isPending && (
        <LoadingSpinner message="Searching students..." />
      )}

      {searchMutation.error && (
        <Alert
          type="error"
          title="Search Error"
          message={searchMutation.error.message}
        />
      )}

      {searchResults && (
        <div className="bg-white rounded-lg shadow-sm border border-secondary-200">
          {/* Results Header */}
          <div className="px-6 py-4 border-b border-secondary-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-secondary-900">
                  Search Results
                </h3>
                <p className="text-sm text-secondary-600">
                  Found {searchResults.data?.totalRecords || 0} students matching your criteria
                </p>
              </div>
              {searchResults.data?.students?.length > 0 && (
                <Button
                  variant="outline"
                  onClick={exportResults}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export Results
                </Button>
              )}
            </div>
          </div>

          {/* Results Table */}
          {searchResults.data?.students?.length > 0 ? (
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
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-secondary-200">
                  {searchResults.data.students.map((student) => (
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
                          10th: {formatPercentage(student.tenthPercentage)} | 12th: {formatPercentage(student.twelfthPercentage)}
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <Search className="mx-auto h-12 w-12 text-secondary-400" />
              <h3 className="mt-4 text-sm font-medium text-secondary-900">No students found</h3>
              <p className="mt-2 text-sm text-secondary-500">
                Try adjusting your search criteria to find more results.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdvancedSearchPage;
