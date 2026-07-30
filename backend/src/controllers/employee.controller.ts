import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const getEmployees = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const search = (req.query.search as string) || '';
    const department = (req.query.department as string) || '';
    const status = (req.query.status as string) || '';
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    // Build filter conditions
    const where: any = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { employeeCode: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (department) {
      where.department = { equals: department, mode: 'insensitive' };
    }

    if (status) {
      where.status = status;
    }

    // If logged in as an Employee, they should only see active directory or restrict based on requirements.
    // However, typical HRMS lets employees view the active directory.
    // We will let anyone view list, but restrict mutate (Create, Update, Delete) to ADMIN.

    const [employees, totalCount] = await prisma.$transaction([
      prisma.employee.findMany({
        where,
        skip,
        take: limit,
        orderBy: { employeeCode: 'asc' },
      }),
      prisma.employee.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: employees,
      pagination: {
        totalItems: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: page,
        itemsPerPage: limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    // Check if the user is an Employee and is trying to view someone else's details.
    // Standard requirements: "Employee Capabilities: Login, View Own Profile".
    // Admin can view any employee.
    if (req.user?.role === 'EMPLOYEE') {
      // Find the employee profile associated with the logged-in user's email
      const employeeProfile = await prisma.employee.findUnique({
        where: { email: req.user.email },
      });

      if (!employeeProfile || employeeProfile.id !== id) {
        res.status(403).json({
          success: false,
          message: 'Access denied: Employees can only view their own profile details',
        });
        return;
      }
    }

    const employee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeByEmail = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const email = req.user?.email;

    if (!email) {
      res.status(400).json({
        success: false,
        message: 'Invalid user email in session',
      });
      return;
    }

    const employee = await prisma.employee.findUnique({
      where: { email },
    });

    if (!employee) {
      res.status(404).json({
        success: false,
        message: 'Employee profile not found for the logged-in user',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

export const createEmployee = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      fullName,
      email,
      phone,
      department,
      designation,
      joiningDate,
      salary,
      address,
      profilePhoto,
      status,
    } = req.body;

    const existingEmployee = await prisma.employee.findUnique({
      where: { email },
    });

    if (existingEmployee) {
      res.status(400).json({
        success: false,
        message: 'An employee with this email already exists',
      });
      return;
    }

    // Auto-generate employeeCode: EMP-10001, etc.
    const latestEmployee = await prisma.employee.findFirst({
      orderBy: { employeeCode: 'desc' },
    });
    
    let nextNum = 10001;
    if (latestEmployee && latestEmployee.employeeCode) {
      const match = latestEmployee.employeeCode.match(/EMP-(\d+)/);
      if (match) {
        nextNum = parseInt(match[1]) + 1;
      }
    }
    const employeeCode = `EMP-${nextNum}`;

    const employee = await prisma.employee.create({
      data: {
        employeeCode,
        fullName,
        email,
        phone,
        department,
        designation,
        joiningDate,
        salary,
        address,
        profilePhoto: profilePhoto || null,
        status: status || 'Active',
      },
    });

    res.status(201).json({
      success: true,
      message: 'Employee profile created successfully',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEmployee = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const existingEmployee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!existingEmployee) {
      res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
      return;
    }

    if (updateData.email && updateData.email !== existingEmployee.email) {
      const emailExists = await prisma.employee.findUnique({
        where: { email: updateData.email },
      });
      if (emailExists) {
        res.status(400).json({
          success: false,
          message: 'An employee with this email already exists',
        });
        return;
      }
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: updateData,
    });

    res.status(200).json({
      success: true,
      message: 'Employee profile updated successfully',
      data: updatedEmployee,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEmployee = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const existingEmployee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!existingEmployee) {
      res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
      return;
    }

    await prisma.employee.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardStats = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const totalEmployees = await prisma.employee.count();
    const activeEmployees = await prisma.employee.count({
      where: { status: 'Active' },
    });
    const inactiveEmployees = await prisma.employee.count({
      where: { status: 'Inactive' },
    });
    
    // Get 5 most recently created employees
    const recentEmployees = await prisma.employee.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      stats: {
        total: totalEmployees,
        active: activeEmployees,
        inactive: inactiveEmployees,
        recent: recentEmployees,
      },
    });
  } catch (error) {
    next(error);
  }
};
