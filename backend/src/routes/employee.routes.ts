import { Router } from 'express';
import {
  getEmployees,
  getEmployeeById,
  getEmployeeByEmail,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getDashboardStats,
} from '../controllers/employee.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { employeeCreateSchema, employeeUpdateSchema } from '../validators/employee.validator';

const router = Router();

// Dashboard statistics (Admin only)
router.get('/stats', authenticate, requireRole(['ADMIN']), getDashboardStats);

// Get logged-in employee's profile
router.get('/my-profile', authenticate, requireRole(['ADMIN', 'EMPLOYEE']), getEmployeeByEmail);

// General CRUD endpoints
router.get('/', authenticate, requireRole(['ADMIN', 'EMPLOYEE']), getEmployees);
router.get('/:id', authenticate, requireRole(['ADMIN', 'EMPLOYEE']), getEmployeeById);
router.post('/', authenticate, requireRole(['ADMIN']), validate(employeeCreateSchema), createEmployee);
router.put('/:id', authenticate, requireRole(['ADMIN']), validate(employeeUpdateSchema), updateEmployee);
router.delete('/:id', authenticate, requireRole(['ADMIN']), deleteEmployee);

export default router;
