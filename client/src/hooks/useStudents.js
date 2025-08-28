import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import StudentAPI from '../services/studentService';
import { toast } from '../utils/helpers';

// Query Keys
export const STUDENT_QUERY_KEYS = {
  all: ['students'],
  lists: () => [...STUDENT_QUERY_KEYS.all, 'list'],
  list: (filters) => [...STUDENT_QUERY_KEYS.lists(), filters],
  details: () => [...STUDENT_QUERY_KEYS.all, 'detail'],
  detail: (rollNumber) => [...STUDENT_QUERY_KEYS.details(), rollNumber],
  stats: (filters) => [...STUDENT_QUERY_KEYS.all, 'stats', filters],
};

// Hook to get students with filtering and pagination
export const useStudents = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.list(filters),
    queryFn: () => StudentAPI.getStudents(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  });
};

// Hook to get student by roll number
export const useStudent = (rollNumber, options = {}) => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.detail(rollNumber),
    queryFn: () => StudentAPI.getStudentByRollNumber(rollNumber),
    enabled: !!rollNumber,
    ...options,
  });
};

// Hook to get student statistics
export const useStudentStats = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.stats(filters),
    queryFn: () => StudentAPI.getStudentStats(filters),
    staleTime: 1000 * 60 * 10, // 10 minutes
    ...options,
  });
};

// Hook to create a student
export const useCreateStudent = (options = {}) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: StudentAPI.createStudent,
    onSuccess: (data) => {
      // Invalidate and refetch students list
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.all });
      
      toast.success(data.message || 'Student created successfully');
      options.onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create student');
      options.onError?.(error);
    },
  });
};

// Hook to update a student
export const useUpdateStudent = (options = {}) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ rollNumber, data }) => StudentAPI.updateStudent(rollNumber, data),
    onSuccess: (data, variables) => {
      // Invalidate and refetch student detail and lists
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(variables.rollNumber) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.all });
      
      toast.success(data.message || 'Student updated successfully');
      options.onSuccess?.(data, variables);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update student');
      options.onError?.(error);
    },
  });
};

// Hook to delete a student
export const useDeleteStudent = (options = {}) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: StudentAPI.deleteStudent,
    onSuccess: (data, rollNumber) => {
      // Remove from cache and invalidate lists
      queryClient.removeQueries({ queryKey: STUDENT_QUERY_KEYS.detail(rollNumber) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.all });
      
      toast.success(data.message || 'Student deleted successfully');
      options.onSuccess?.(data, rollNumber);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete student');
      options.onError?.(error);
    },
  });
};

// Hook to search students
export const useSearchStudents = (options = {}) => {
  return useMutation({
    mutationFn: StudentAPI.searchStudents,
    onError: (error) => {
      toast.error(error.message || 'Search failed');
      options.onError?.(error);
    },
  });
};

// Hook to upload Excel file
export const useUploadExcel = (options = {}) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ file, additionalData, ...uploadOptions }) => StudentAPI.uploadExcel(file, additionalData, uploadOptions),
    onSuccess: (data) => {
      // Invalidate all student queries
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.all });
      
      toast.success(data.message || 'Excel file uploaded successfully');
      options.onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to upload Excel file');
      options.onError?.(error);
    },
  });
};

// Hook to bulk update from Excel
export const useBulkUpdateFromExcel = (options = {}) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ file, additionalData, ...uploadOptions }) => StudentAPI.bulkUpdateFromExcel(file, additionalData, uploadOptions),
    onSuccess: (data) => {
      // Invalidate all student queries
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.all });
      
      toast.success(data.message || 'Bulk update completed successfully');
      options.onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to perform bulk update');
      options.onError?.(error);
    },
  });
};

// Hook to download template
export const useDownloadTemplate = (options = {}) => {
  return useMutation({
    mutationFn: StudentAPI.downloadTemplate,
    onSuccess: (data) => {
      toast.success(data.message || 'Template downloaded successfully');
      options.onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to download template');
      options.onError?.(error);
    },
  });
};

// Hook to export to Excel
export const useExportToExcel = (options = {}) => {
  return useMutation({
    mutationFn: StudentAPI.exportToExcel,
    onSuccess: (data) => {
      toast.success(data.message || 'Data exported successfully');
      options.onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to export data');
      options.onError?.(error);
    },
  });
};
