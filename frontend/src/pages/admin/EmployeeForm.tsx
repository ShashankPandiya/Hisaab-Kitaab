import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../services/api';
import { X, Briefcase, Calendar, DollarSign, Mail, Phone, MapPin, User, Image } from 'lucide-react';
import toast from 'react-hot-toast';

const employeeFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(5, 'Phone number must be at least 5 characters'),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  joiningDate: z.string().min(1, 'Joining date is required'),
  salary: z.preprocess(
    (val) => (val === '' ? undefined : Number(val)),
    z.number({ invalid_type_error: 'Salary must be a number' }).positive('Salary must be a positive number')
  ),
  address: z.string().min(1, 'Address is required'),
  profilePhoto: z.string().url('Profile Photo must be a valid URL').optional().or(z.literal('')),
  status: z.enum(['Active', 'Inactive']).optional().default('Active'),
});

type EmployeeFormValues = z.infer<typeof employeeFormSchema>;

interface EmployeeFormProps {
  employeeId?: string | null;
  onClose: (refetch?: boolean) => void;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ employeeId, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isEditMode = !!employeeId;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: {
      status: 'Active',
      profilePhoto: '',
    },
  });

  useEffect(() => {
    if (isEditMode && employeeId) {
      const fetchEmployee = async () => {
        setLoading(true);
        try {
          const response = await api.get(`/employees/${employeeId}`);
          if (response.data.success) {
            const data = response.data.data;
            // Pre-fill form fields
            setValue('fullName', data.fullName);
            setValue('email', data.email);
            setValue('phone', data.phone);
            setValue('department', data.department);
            setValue('designation', data.designation);
            // Format joiningDate to YYYY-MM-DD for date input
            const dateObj = new Date(data.joiningDate);
            const formattedDate = dateObj.toISOString().split('T')[0];
            setValue('joiningDate', formattedDate);
            setValue('salary', data.salary);
            setValue('address', data.address);
            setValue('profilePhoto', data.profilePhoto || '');
            setValue('status', data.status as 'Active' | 'Inactive');
          }
        } catch (error) {
          console.error(error);
          toast.error('Failed to load employee details for editing');
          onClose();
        } finally {
          setLoading(false);
        }
      };

      fetchEmployee();
    } else {
      reset({
        fullName: '',
        email: '',
        phone: '',
        department: '',
        designation: '',
        joiningDate: new Date().toISOString().split('T')[0],
        salary: undefined,
        address: '',
        profilePhoto: '',
        status: 'Active',
      });
    }
  }, [employeeId, isEditMode, setValue, reset, onClose]);

  const onSubmit = async (data: EmployeeFormValues) => {
    setSubmitting(true);
    const toastId = toast.loading(isEditMode ? 'Updating profile...' : 'Creating profile...');
    try {
      let response;
      if (isEditMode && employeeId) {
        response = await api.put(`/employees/${employeeId}`, data);
      } else {
        response = await api.post('/employees', data);
      }

      if (response.data.success) {
        toast.success(
          isEditMode ? 'Employee updated successfully' : 'Employee created successfully',
          { id: toastId }
        );
        onClose(true); // Close drawer and request a database refetch
      }
    } catch (error: any) {
      console.error(error);
      const errorMsg = error.response?.data?.message || 'Action failed. Please try again.';
      toast.error(errorMsg, { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  const departments = ['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales', 'Design', 'Unassigned'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full p-12">
        <div className="w-8 h-8 border-4 border-slate-100 border-t-brand-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Form Drawer Header */}
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div>
          <h3 className="text-lg font-bold text-slate-800">
            {isEditMode ? 'Edit Employee Profile' : 'Register New Employee'}
          </h3>
          <p className="text-xs text-slate-500">
            {isEditMode ? 'Modify existing directory dossier fields' : 'Fill in coordinates to create staff profile'}
          </p>
        </div>
        <button
          onClick={() => onClose()}
          className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Form Drawer Content */}
      <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-5">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Full Name</label>
          <div className="mt-1 relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <User className="w-4.5 h-4.5" />
            </div>
            <input
              type="text"
              className={`block w-full pl-9 pr-3 py-2.5 border rounded-xl border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all ${
                errors.fullName ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
              }`}
              placeholder="Jane Doe"
              {...register('fullName')}
            />
          </div>
          {errors.fullName && <p className="mt-1.5 text-xs text-red-500">{errors.fullName.message}</p>}
        </div>

        {/* Email & Phone grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Email Address</label>
            <div className="mt-1 relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4.5 h-4.5" />
              </div>
              <input
                type="email"
                className={`block w-full pl-9 pr-3 py-2.5 border rounded-xl border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all ${
                  errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
                }`}
                placeholder="jane.doe@workforcepro.com"
                {...register('email')}
              />
            </div>
            {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone Number</label>
            <div className="mt-1 relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Phone className="w-4.5 h-4.5" />
              </div>
              <input
                type="text"
                className={`block w-full pl-9 pr-3 py-2.5 border rounded-xl border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all ${
                  errors.phone ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
                }`}
                placeholder="+15550201"
                {...register('phone')}
              />
            </div>
            {errors.phone && <p className="mt-1.5 text-xs text-red-500">{errors.phone.message}</p>}
          </div>
        </div>

        {/* Department & Designation grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Department */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</label>
            <select
              className="mt-1 block w-full px-3 py-2.5 border rounded-xl border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
              {...register('department')}
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && <p className="mt-1.5 text-xs text-red-500">{errors.department.message}</p>}
          </div>

          {/* Designation */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Designation</label>
            <div className="mt-1 relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Briefcase className="w-4.5 h-4.5" />
              </div>
              <input
                type="text"
                className={`block w-full pl-9 pr-3 py-2.5 border rounded-xl border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all ${
                  errors.designation ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
                }`}
                placeholder="Software Engineer"
                {...register('designation')}
              />
            </div>
            {errors.designation && <p className="mt-1.5 text-xs text-red-500">{errors.designation.message}</p>}
          </div>
        </div>

        {/* Joining Date & Salary grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Joining Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Date of Joining</label>
            <div className="mt-1 relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Calendar className="w-4.5 h-4.5" />
              </div>
              <input
                type="date"
                className={`block w-full pl-9 pr-3 py-2.5 border rounded-xl border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all ${
                  errors.joiningDate ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
                }`}
                {...register('joiningDate')}
              />
            </div>
            {errors.joiningDate && <p className="mt-1.5 text-xs text-red-500">{errors.joiningDate.message}</p>}
          </div>

          {/* Salary */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Salary (Annual)</label>
            <div className="mt-1 relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <DollarSign className="w-4.5 h-4.5" />
              </div>
              <input
                type="number"
                step="0.01"
                className={`block w-full pl-9 pr-3 py-2.5 border rounded-xl border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all ${
                  errors.salary ? 'border-red-500 focus:ring-red-500' : ''
                }`}
                placeholder="75000"
                {...register('salary')}
              />
            </div>
            {errors.salary && <p className="mt-1.5 text-xs text-red-500">{errors.salary.message}</p>}
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Home Address</label>
          <div className="mt-1 relative rounded-xl shadow-sm">
            <div className="absolute top-3 left-0 pl-3 flex items-start pointer-events-none text-slate-400">
              <MapPin className="w-4.5 h-4.5" />
            </div>
            <textarea
              rows={3}
              className={`block w-full pl-9 pr-3 py-2.5 border rounded-xl border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all ${
                errors.address ? 'border-red-500 focus:ring-red-500' : ''
              }`}
              placeholder="123 tech Lane, SF, CA"
              {...register('address')}
            />
          </div>
          {errors.address && <p className="mt-1.5 text-xs text-red-500">{errors.address.message}</p>}
        </div>

        {/* Profile Photo URL */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Profile Photo URL</label>
          <div className="mt-1 relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Image className="w-4.5 h-4.5" />
            </div>
            <input
              type="text"
              className={`block w-full pl-9 pr-3 py-2.5 border rounded-xl border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all ${
                errors.profilePhoto ? 'border-red-500 focus:ring-red-500' : ''
              }`}
              placeholder="https://images.unsplash.com/photo-xxx"
              {...register('profilePhoto')}
            />
          </div>
          {errors.profilePhoto && <p className="mt-1.5 text-xs text-red-500">{errors.profilePhoto.message}</p>}
        </div>

        {/* Employment Status */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Employment Status</label>
          <div className="mt-1 flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm text-slate-700 font-medium cursor-pointer">
              <input
                type="radio"
                value="Active"
                className="h-4.5 w-4.5 rounded-full border-slate-300 text-brand-500 focus:ring-brand-500"
                {...register('status')}
              />
              <span>Active</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 font-medium cursor-pointer">
              <input
                type="radio"
                value="Inactive"
                className="h-4.5 w-4.5 rounded-full border-slate-300 text-brand-500 focus:ring-brand-500"
                {...register('status')}
              />
              <span>Inactive</span>
            </label>
          </div>
        </div>

        {/* Form actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onClose()}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-brand-500 text-sm font-semibold text-white hover:bg-brand-600 shadow-lg shadow-brand-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {isEditMode ? 'Save Changes' : 'Register Staff'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;
