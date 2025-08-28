import { Users, BarChart3, Upload, TrendingUp, Calendar, Award } from 'lucide-react';
import { useStudentStats } from '../hooks/useStudents';
import { LoadingSpinner } from '../components/ui';

const DashboardPage = ({ onNavigate }) => {
  const { data: statsData, isLoading: statsLoading } = useStudentStats();
  const stats = statsData?.data || {};

  if (statsLoading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Dashboard</h1>
        <p className="mt-1 text-sm text-secondary-600">
          Welcome to PlaceX Student Management System
        </p>
      </div>

      {/* Quick Stats */}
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
              <Award className="h-8 w-8 text-success-600" />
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
              <TrendingUp className="h-8 w-8 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Placement Rate</p>
              <p className="text-2xl font-bold text-secondary-900">
                {stats.placementRate ? `${stats.placementRate.toFixed(1)}%` : '0%'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Average CGPA</p>
              <p className="text-2xl font-bold text-secondary-900">
                {stats.averageCgpa ? stats.averageCgpa.toFixed(2) : '0.00'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button 
              onClick={() => onNavigate?.('students')}
              className="w-full flex items-center px-4 py-3 text-left bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
            >
              <Users className="w-5 h-5 text-primary-600 mr-3" />
              <div>
                <p className="font-medium text-primary-900">Add New Student</p>
                <p className="text-sm text-primary-600">Create a new student record</p>
              </div>
            </button>
            <button 
              onClick={() => onNavigate?.('import')}
              className="w-full flex items-center px-4 py-3 text-left bg-success-50 rounded-lg hover:bg-success-100 transition-colors"
            >
              <Upload className="w-5 h-5 text-success-600 mr-3" />
              <div>
                <p className="font-medium text-success-900">Import Data</p>
                <p className="text-sm text-success-600">Upload Excel file with student data</p>
              </div>
            </button>
            <button 
              onClick={() => onNavigate?.('analytics')}
              className="w-full flex items-center px-4 py-3 text-left bg-warning-50 rounded-lg hover:bg-warning-100 transition-colors"
            >
              <BarChart3 className="w-5 h-5 text-warning-600 mr-3" />
              <div>
                <p className="font-medium text-warning-900">View Analytics</p>
                <p className="text-sm text-warning-600">Detailed reports and statistics</p>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-success-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm text-secondary-900">50 students imported successfully</p>
                <p className="text-xs text-secondary-500">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm text-secondary-900">Student record updated for John Doe</p>
                <p className="text-xs text-secondary-500">4 hours ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-warning-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm text-secondary-900">Data export completed</p>
                <p className="text-xs text-secondary-500">6 hours ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Info */}
      <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg border border-primary-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-primary-900">System Status</h3>
            <p className="text-sm text-primary-600 mt-1">All systems operational</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-success-500 rounded-full"></div>
            <span className="text-sm font-medium text-success-700">Online</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
