import { useEffect, useState } from 'react';
import { useStudents, useStudentStats } from '../hooks/useStudents';
import { LoadingSpinner, Alert } from '../components/ui';

const APITestPage = () => {
  const [testResult, setTestResult] = useState('');
  
  // Test student query
  const { 
    data: studentsData, 
    isLoading: studentsLoading, 
    error: studentsError 
  } = useStudents();
  
  // Test stats query
  const { 
    data: statsData, 
    isLoading: statsLoading, 
    error: statsError 
  } = useStudentStats();

  useEffect(() => {
    if (studentsData || studentsError) {
      const result = {
        timestamp: new Date().toISOString(),
        students: {
          success: !!studentsData,
          error: studentsError?.message || null,
          data: studentsData,
        },
        stats: {
          success: !!statsData,
          error: statsError?.message || null,
          data: statsData,
        }
      };
      setTestResult(JSON.stringify(result, null, 2));
    }
  }, [studentsData, studentsError, statsData, statsError]);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">API Connection Test</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Students API Test</h2>
          {studentsLoading ? (
            <div className="flex items-center gap-2">
              <LoadingSpinner size="sm" />
              <span>Loading students...</span>
            </div>
          ) : studentsError ? (
            <Alert variant="error">
              <strong>Error:</strong> {studentsError.message}
            </Alert>
          ) : (
            <Alert variant="success">
              Students API working! Found {studentsData?.data?.length || 0} students.
            </Alert>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Stats API Test</h2>
          {statsLoading ? (
            <div className="flex items-center gap-2">
              <LoadingSpinner size="sm" />
              <span>Loading stats...</span>
            </div>
          ) : statsError ? (
            <Alert variant="error">
              <strong>Error:</strong> {statsError.message}
            </Alert>
          ) : (
            <Alert variant="success">
              Stats API working!
            </Alert>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">API Response Details</h2>
        <pre className="bg-gray-100 p-4 rounded-md text-xs overflow-auto max-h-96">
          {testResult || 'Loading...'}
        </pre>
      </div>

      <div className="card mt-6">
        <h2 className="text-lg font-semibold mb-4">Manual API Test</h2>
        <button 
          className="btn-primary mr-4"
          onClick={async () => {
            try {
              const response = await fetch('http://localhost:5000/api/students');
              const data = await response.json();
              console.log('Manual fetch result:', data);
              alert('Check console for manual fetch result');
            } catch (error) {
              console.error('Manual fetch error:', error);
              alert('Manual fetch failed - check console');
            }
          }}
        >
          Test Manual Fetch
        </button>
        
        <button 
          className="btn-secondary"
          onClick={() => {
            console.log('API Base URL:', import.meta.env.VITE_API_URL);
            console.log('Environment:', import.meta.env);
          }}
        >
          Log Environment
        </button>
      </div>
    </div>
  );
};

export default APITestPage;
