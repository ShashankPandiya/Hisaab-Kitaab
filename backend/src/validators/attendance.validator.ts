import { z } from 'zod';

export const checkInSchema = z.object({
  remarks: z.string().optional().or(z.literal('')),
});

export const adminMarkAttendanceSchema = z.object({
  employeeId: z.string().uuid('Invalid Employee ID'),
  checkInTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid check-in time format',
  }),
  checkOutTime: z.string().refine((val) => !val || !isNaN(Date.parse(val)), {
    message: 'Invalid check-out time format',
  }).nullable().optional(),
  status: z.enum(['Present', 'Late', 'Half Day', 'Absent']),
  remarks: z.string().optional().nullable(),
  attendanceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Date must be in YYYY-MM-DD format',
  }),
});

export const adminUpdateAttendanceSchema = z.object({
  checkInTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid check-in time format',
  }),
  checkOutTime: z.string().refine((val) => !val || !isNaN(Date.parse(val)), {
    message: 'Invalid check-out time format',
  }).nullable().optional(),
  status: z.enum(['Present', 'Late', 'Half Day', 'Absent']),
  remarks: z.string().optional().nullable(),
  attendanceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Date must be in YYYY-MM-DD format',
  }),
});
