import { z } from 'zod';

export const employeeCreateSchema = z.object({
  fullName: z.string().min(2, 'Full Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(5, 'Phone number must be at least 5 characters'),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  joiningDate: z.preprocess(
    (val) => (typeof val === 'string' ? new Date(val) : val),
    z.date({ required_error: 'Joining date is required' })
  ),
  salary: z.preprocess(
    (val) => (typeof val === 'string' ? parseFloat(val) : val),
    z.number().positive('Salary must be a positive number')
  ),
  address: z.string().min(1, 'Address is required'),
  profilePhoto: z.string().url('Profile Photo must be a valid URL').optional().or(z.literal('')),
  status: z.enum(['Active', 'Inactive']).optional().default('Active'),
});

export const employeeUpdateSchema = employeeCreateSchema.partial();
