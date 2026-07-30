import { Router } from 'express';
import {
  checkIn,
  checkOut,
  getTodayAttendance,
  getMyHistory
} from '../controllers/attendance.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { checkInSchema } from '../validators/attendance.validator';

const router = Router();

// Check-in (Employee/Admin can check-in)
router.post(
  '/check-in',
  authenticate,
  requireRole(['ADMIN', 'EMPLOYEE']),
  validate(checkInSchema),
  checkIn
);

// Check-out
router.post(
  '/check-out',
  authenticate,
  requireRole(['ADMIN', 'EMPLOYEE']),
  checkOut
);

// Get today's attendance details for current logged in user
router.get(
  '/me',
  authenticate,
  requireRole(['ADMIN', 'EMPLOYEE']),
  getTodayAttendance
);

// Get monthly attendance history for current logged in user
router.get(
  '/history',
  authenticate,
  requireRole(['ADMIN', 'EMPLOYEE']),
  getMyHistory
);

export default router;
