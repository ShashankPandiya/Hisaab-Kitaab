import { Router } from 'express';
import {
  getDailyAttendance,
  getEmployeeAttendance,
  markManualAttendance,
  correctAttendance,
  deleteAttendance
} from '../controllers/attendance.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import {
  adminMarkAttendanceSchema,
  adminUpdateAttendanceSchema
} from '../validators/attendance.validator';

const router = Router();

// Retrieve daily attendance log (filtered, searched, paginated)
router.get(
  '/',
  authenticate,
  requireRole(['ADMIN']),
  getDailyAttendance
);

// Retrieve attendance history of a specific employee
router.get(
  '/:employeeId',
  authenticate,
  requireRole(['ADMIN']),
  getEmployeeAttendance
);

// Admin marks attendance manually for an employee
router.post(
  '/',
  authenticate,
  requireRole(['ADMIN']),
  validate(adminMarkAttendanceSchema),
  markManualAttendance
);

// Admin corrects an existing attendance record
router.put(
  '/:id',
  authenticate,
  requireRole(['ADMIN']),
  validate(adminUpdateAttendanceSchema),
  correctAttendance
);

// Admin deletes an incorrect attendance record
router.delete(
  '/:id',
  authenticate,
  requireRole(['ADMIN']),
  deleteAttendance
);

export default router;
