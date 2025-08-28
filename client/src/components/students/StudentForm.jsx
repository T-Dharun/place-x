import { useState } from 'react';
import { X } from 'lucide-react';
import { Modal, Button, Input, Select } from '../ui';
import { useCreateStudent, useUpdateStudent } from '../../hooks/useStudents';
import { 
  validateEmail, 
  validatePhone, 
  validateRollNumber,
  validateCGPA,
  validatePercentage,
  GENDER_OPTIONS,
  ADMISSION_MODE_OPTIONS,
  COURSE_OPTIONS,
  DEPARTMENT_OPTIONS,
  PLACEMENT_STATUS_OPTIONS 
} from '../../utils/helpers';

const StudentForm = ({ isOpen, onClose, student = null, mode = 'create' }) => {
  const isEditing = mode === 'edit' && student;
  
  const [formData, setFormData] = useState({
    rollNumber: student?.rollNumber || '',
    fullName: student?.fullName || '',
    firstName: student?.firstName || '',
    lastName: student?.lastName || '',
    gender: student?.gender || '',
    dateOfBirth: student?.dateOfBirth ? new Date(student.dateOfBirth).toISOString().split('T')[0] : '',
    primaryMobile: student?.primaryMobile || '',
    primaryEmail: student?.primaryEmail || '',
    collegeEmail: student?.collegeEmail || '',
    course: student?.course || 'B.Tech',
    department: student?.department || 'Computer Science',
    academicYear: student?.academicYear || '2024-25',
    tenthPercentage: student?.tenthPercentage || '',
    twelfthPercentage: student?.twelfthPercentage || '',
    diplomaPercentage: student?.diplomaPercentage || '',
    cgpa: student?.cgpa || '',
    currentArrears: student?.currentArrears || 0,
    historyOfArrears: student?.historyOfArrears || 0,
    nativeAddress: student?.nativeAddress || '',
    presentAddress: student?.presentAddress || '',
    nativeLocation: student?.nativeLocation || '',
    fatherName: student?.fatherName || '',
    fatherOccupation: student?.fatherOccupation || '',
    fatherMobile: student?.fatherMobile || '',
    motherName: student?.motherName || '',
    motherOccupation: student?.motherOccupation || '',
    motherMobile: student?.motherMobile || '',
    community: student?.community || '',
    nationality: student?.nationality || 'Indian',
    admissionMode: student?.admissionMode || '',
    firstGraduate: student?.firstGraduate || false,
    motherTongue: student?.motherTongue || '',
    aadharNumber: student?.aadharNumber || '',
    panNumber: student?.panNumber || '',
    passportNumber: student?.passportNumber || '',
    placementStatus: student?.placementStatus || '',
    leetcodeId: student?.leetcodeId || '',
    githubId: student?.githubId || '',
    linkedinId: student?.linkedinId || '',
  });

  const [errors, setErrors] = useState({});
  const [currentTab, setCurrentTab] = useState('basic');

  const createMutation = useCreateStudent();
  const updateMutation = useUpdateStudent();

  const tabs = [
    { id: 'basic', label: 'Basic Info' },
    { id: 'academic', label: 'Academic' },
    { id: 'family', label: 'Family' },
    { id: 'documents', label: 'Documents' },
    { id: 'social', label: 'Social' },
  ];

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Required fields validation
    if (!formData.rollNumber) newErrors.rollNumber = 'Roll number is required';
    else if (!validateRollNumber(formData.rollNumber)) newErrors.rollNumber = 'Invalid roll number format';

    if (!formData.fullName) newErrors.fullName = 'Full name is required';
    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    if (!formData.primaryMobile) newErrors.primaryMobile = 'Primary mobile is required';
    else if (!validatePhone(formData.primaryMobile)) newErrors.primaryMobile = 'Invalid mobile number';

    if (!formData.primaryEmail) newErrors.primaryEmail = 'Primary email is required';
    else if (!validateEmail(formData.primaryEmail)) newErrors.primaryEmail = 'Invalid email format';

    if (formData.collegeEmail && !validateEmail(formData.collegeEmail)) {
      newErrors.collegeEmail = 'Invalid email format';
    }

    // Academic validations
    if (formData.tenthPercentage && !validatePercentage(formData.tenthPercentage)) {
      newErrors.tenthPercentage = 'Invalid percentage (0-100)';
    }
    if (formData.twelfthPercentage && !validatePercentage(formData.twelfthPercentage)) {
      newErrors.twelfthPercentage = 'Invalid percentage (0-100)';
    }
    if (formData.diplomaPercentage && !validatePercentage(formData.diplomaPercentage)) {
      newErrors.diplomaPercentage = 'Invalid percentage (0-100)';
    }
    if (formData.cgpa && !validateCGPA(formData.cgpa)) {
      newErrors.cgpa = 'Invalid CGPA (0-10)';
    }

    // Phone number validations
    if (formData.fatherMobile && !validatePhone(formData.fatherMobile)) {
      newErrors.fatherMobile = 'Invalid mobile number';
    }
    if (formData.motherMobile && !validatePhone(formData.motherMobile)) {
      newErrors.motherMobile = 'Invalid mobile number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const submitData = { ...formData };
      
      // Convert string numbers to numbers
      ['tenthPercentage', 'twelfthPercentage', 'diplomaPercentage', 'cgpa', 'currentArrears', 'historyOfArrears'].forEach(field => {
        if (submitData[field] && submitData[field] !== '') {
          submitData[field] = Number(submitData[field]);
        }
      });

      if (isEditing) {
        await updateMutation.mutateAsync({
          rollNumber: student.rollNumber,
          data: submitData
        });
      } else {
        await createMutation.mutateAsync(submitData);
      }
      
      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const renderBasicTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="Roll Number"
        value={formData.rollNumber}
        onChange={(e) => handleChange('rollNumber', e.target.value)}
        error={errors.rollNumber}
        required
        disabled={isEditing}
      />
      <Input
        label="Full Name"
        value={formData.fullName}
        onChange={(e) => handleChange('fullName', e.target.value)}
        error={errors.fullName}
        required
      />
      <Input
        label="First Name"
        value={formData.firstName}
        onChange={(e) => handleChange('firstName', e.target.value)}
        error={errors.firstName}
        required
      />
      <Input
        label="Last Name"
        value={formData.lastName}
        onChange={(e) => handleChange('lastName', e.target.value)}
        error={errors.lastName}
        required
      />
      <Select
        label="Gender"
        options={GENDER_OPTIONS}
        value={formData.gender}
        onChange={(e) => handleChange('gender', e.target.value)}
        error={errors.gender}
        required
      />
      <Input
        label="Date of Birth"
        type="date"
        value={formData.dateOfBirth}
        onChange={(e) => handleChange('dateOfBirth', e.target.value)}
        error={errors.dateOfBirth}
        required
      />
      <Input
        label="Primary Mobile"
        value={formData.primaryMobile}
        onChange={(e) => handleChange('primaryMobile', e.target.value)}
        error={errors.primaryMobile}
        required
      />
      <Input
        label="Primary Email"
        type="email"
        value={formData.primaryEmail}
        onChange={(e) => handleChange('primaryEmail', e.target.value)}
        error={errors.primaryEmail}
        required
      />
      <Input
        label="College Email"
        type="email"
        value={formData.collegeEmail}
        onChange={(e) => handleChange('collegeEmail', e.target.value)}
        error={errors.collegeEmail}
      />
      <Select
        label="Course"
        options={COURSE_OPTIONS}
        value={formData.course}
        onChange={(e) => handleChange('course', e.target.value)}
        error={errors.course}
      />
      <Select
        label="Department"
        options={DEPARTMENT_OPTIONS}
        value={formData.department}
        onChange={(e) => handleChange('department', e.target.value)}
        error={errors.department}
      />
      <Input
        label="Academic Year"
        value={formData.academicYear}
        onChange={(e) => handleChange('academicYear', e.target.value)}
        error={errors.academicYear}
      />
    </div>
  );

  const renderAcademicTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="10th Percentage"
        type="number"
        step="0.01"
        min="0"
        max="100"
        value={formData.tenthPercentage}
        onChange={(e) => handleChange('tenthPercentage', e.target.value)}
        error={errors.tenthPercentage}
      />
      <Input
        label="12th Percentage"
        type="number"
        step="0.01"
        min="0"
        max="100"
        value={formData.twelfthPercentage}
        onChange={(e) => handleChange('twelfthPercentage', e.target.value)}
        error={errors.twelfthPercentage}
      />
      <Input
        label="Diploma Percentage"
        type="number"
        step="0.01"
        min="0"
        max="100"
        value={formData.diplomaPercentage}
        onChange={(e) => handleChange('diplomaPercentage', e.target.value)}
        error={errors.diplomaPercentage}
      />
      <Input
        label="CGPA"
        type="number"
        step="0.01"
        min="0"
        max="10"
        value={formData.cgpa}
        onChange={(e) => handleChange('cgpa', e.target.value)}
        error={errors.cgpa}
      />
      <Input
        label="Current Arrears"
        type="number"
        min="0"
        value={formData.currentArrears}
        onChange={(e) => handleChange('currentArrears', e.target.value)}
        error={errors.currentArrears}
      />
      <Input
        label="History of Arrears"
        type="number"
        min="0"
        value={formData.historyOfArrears}
        onChange={(e) => handleChange('historyOfArrears', e.target.value)}
        error={errors.historyOfArrears}
      />
      <Select
        label="Admission Mode"
        options={ADMISSION_MODE_OPTIONS}
        value={formData.admissionMode}
        onChange={(e) => handleChange('admissionMode', e.target.value)}
        error={errors.admissionMode}
      />
      <Select
        label="Placement Status"
        options={PLACEMENT_STATUS_OPTIONS}
        value={formData.placementStatus}
        onChange={(e) => handleChange('placementStatus', e.target.value)}
        error={errors.placementStatus}
      />
    </div>
  );

  const renderFamilyTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="Father's Name"
        value={formData.fatherName}
        onChange={(e) => handleChange('fatherName', e.target.value)}
        error={errors.fatherName}
      />
      <Input
        label="Father's Occupation"
        value={formData.fatherOccupation}
        onChange={(e) => handleChange('fatherOccupation', e.target.value)}
        error={errors.fatherOccupation}
      />
      <Input
        label="Father's Mobile"
        value={formData.fatherMobile}
        onChange={(e) => handleChange('fatherMobile', e.target.value)}
        error={errors.fatherMobile}
      />
      <Input
        label="Mother's Name"
        value={formData.motherName}
        onChange={(e) => handleChange('motherName', e.target.value)}
        error={errors.motherName}
      />
      <Input
        label="Mother's Occupation"
        value={formData.motherOccupation}
        onChange={(e) => handleChange('motherOccupation', e.target.value)}
        error={errors.motherOccupation}
      />
      <Input
        label="Mother's Mobile"
        value={formData.motherMobile}
        onChange={(e) => handleChange('motherMobile', e.target.value)}
        error={errors.motherMobile}
      />
      <Input
        label="Community"
        value={formData.community}
        onChange={(e) => handleChange('community', e.target.value)}
        error={errors.community}
      />
      <Input
        label="Mother Tongue"
        value={formData.motherTongue}
        onChange={(e) => handleChange('motherTongue', e.target.value)}
        error={errors.motherTongue}
      />
      <div className="md:col-span-2">
        <Input
          label="Native Address"
          value={formData.nativeAddress}
          onChange={(e) => handleChange('nativeAddress', e.target.value)}
          error={errors.nativeAddress}
        />
      </div>
      <div className="md:col-span-2">
        <Input
          label="Present Address"
          value={formData.presentAddress}
          onChange={(e) => handleChange('presentAddress', e.target.value)}
          error={errors.presentAddress}
        />
      </div>
    </div>
  );

  const renderDocumentsTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="Aadhar Number"
        value={formData.aadharNumber}
        onChange={(e) => handleChange('aadharNumber', e.target.value)}
        error={errors.aadharNumber}
        helper="12-digit Aadhar number"
      />
      <Input
        label="PAN Number"
        value={formData.panNumber}
        onChange={(e) => handleChange('panNumber', e.target.value)}
        error={errors.panNumber}
        helper="Format: ABCDE1234F"
      />
      <Input
        label="Passport Number"
        value={formData.passportNumber}
        onChange={(e) => handleChange('passportNumber', e.target.value)}
        error={errors.passportNumber}
      />
      <Input
        label="Nationality"
        value={formData.nationality}
        onChange={(e) => handleChange('nationality', e.target.value)}
        error={errors.nationality}
      />
    </div>
  );

  const renderSocialTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="LeetCode ID"
        value={formData.leetcodeId}
        onChange={(e) => handleChange('leetcodeId', e.target.value)}
        error={errors.leetcodeId}
      />
      <Input
        label="GitHub ID"
        value={formData.githubId}
        onChange={(e) => handleChange('githubId', e.target.value)}
        error={errors.githubId}
      />
      <Input
        label="LinkedIn ID"
        value={formData.linkedinId}
        onChange={(e) => handleChange('linkedinId', e.target.value)}
        error={errors.linkedinId}
      />
    </div>
  );

  const renderTabContent = () => {
    switch (currentTab) {
      case 'basic': return renderBasicTab();
      case 'academic': return renderAcademicTab();
      case 'family': return renderFamilyTab();
      case 'documents': return renderDocumentsTab();
      case 'social': return renderSocialTab();
      default: return renderBasicTab();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Student' : 'Add New Student'}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tabs */}
        <div className="border-b border-secondary-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCurrentTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  currentTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="py-4">
          {renderTabContent()}
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-secondary-200">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={createMutation.isPending || updateMutation.isPending}
          >
            {isEditing ? 'Update Student' : 'Create Student'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default StudentForm;
