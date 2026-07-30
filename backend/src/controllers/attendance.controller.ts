import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

// Helper to get normalized UTC midnight date for a given Date object based on local timezone
const getStartOfDay = (date: Date): Date => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return new Date(`${year}-${month}-${day}T00:00:00.000Z`);
};

// Helper to calculate working hours
const calculateHours = (checkIn: Date, checkOut: Date): number => {
  const diffMs = checkOut.getTime() - checkIn.getTime();
  if (diffMs <= 0) return 0;
  const hours = diffMs / (1000 * 60 * 60);
  return Number(hours.toFixed(2));
};

// 1. Employee Check-In
export const checkIn = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const employee = await prisma.employee.findUnique({
      where: { email: req.user.email },
    });

    if (!employee) {
      res.status(404).json({ success: false, message: 'Employee profile not found' });
      return;
    }

    if (employee.status !== 'Active') {
      res.status(403).json({ success: false, message: 'Employee profile is inactive' });
      return;
    }

    const now = new Date();
    const attendanceDate = getStartOfDay(now);

    // Prevent duplicate check-in for the same day
    const existingRecord = await prisma.attendance.findUnique({
      where: {
        employeeId_attendanceDate: {
          employeeId: employee.id,
          attendanceDate,
        },
      },
    });

    if (existingRecord) {
      res.status(400).json({
        success: false,
        message: 'You have already checked in for today',
      });
      return;
    }

    // Determine status (Late if check-in is after 09:00 AM)
    const hour = now.getHours();
    const minute = now.getMinutes();
    const status = (hour > 9 || (hour === 9 && minute > 0)) ? 'Late' : 'Present';

    const attendance = await prisma.attendance.create({
      data: {
        employeeId: employee.id,
        checkInTime: now,
        attendanceDate,
        status,
        remarks: req.body.remarks || null,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Checked in successfully',
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Employee Check-Out
export const checkOut = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const employee = await prisma.employee.findUnique({
      where: { email: req.user.email },
    });

    if (!employee) {
      res.status(404).json({ success: false, message: 'Employee profile not found' });
      return;
    }

    const now = new Date();
    const attendanceDate = getStartOfDay(now);

    const record = await prisma.attendance.findUnique({
      where: {
        employeeId_attendanceDate: {
          employeeId: employee.id,
          attendanceDate,
        },
      },
    });

    if (!record) {
      res.status(400).json({
        success: false,
        message: 'No check-in record found for today. Please check in first.',
      });
      return;
    }

    if (record.checkOutTime) {
      res.status(400).json({
        success: false,
        message: 'You have already checked out for today',
      });
      return;
    }

    // Calculate working hours
    const workingHours = calculateHours(record.checkInTime, now);

    // If working hours are less than 4 hours, mark as Half Day
    let status = record.status;
    if (workingHours < 4) {
      status = 'Half Day';
    }

    const updatedRecord = await prisma.attendance.update({
      where: { id: record.id },
      data: {
        checkOutTime: now,
        workingHours,
        status,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Checked out successfully',
      data: updatedRecord,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get Today's Attendance
export const getTodayAttendance = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const employee = await prisma.employee.findUnique({
      where: { email: req.user.email },
    });

    if (!employee) {
      res.status(404).json({ success: false, message: 'Employee profile not found' });
      return;
    }

    const now = new Date();
    const attendanceDate = getStartOfDay(now);

    const record = await prisma.attendance.findUnique({
      where: {
        employeeId_attendanceDate: {
          employeeId: employee.id,
          attendanceDate,
        },
      },
    });

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Get Monthly Attendance History (Employee view of self)
export const getMyHistory = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const employee = await prisma.employee.findUnique({
      where: { email: req.user.email },
    });

    if (!employee) {
      res.status(404).json({ success: false, message: 'Employee profile not found' });
      return;
    }

    const now = new Date();
    const month = parseInt(req.query.month as string) || (now.getMonth() + 1);
    const year = parseInt(req.query.year as string) || now.getFullYear();

    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 1));

    const records = await prisma.attendance.findMany({
      where: {
        employeeId: employee.id,
        attendanceDate: {
          gte: startDate,
          lt: endDate,
        },
      },
      orderBy: {
        attendanceDate: 'asc',
      },
    });

    // Compute stats
    let totalWorkingHours = 0;
    let lateArrivals = 0;
    let presentDays = 0;
    let halfDays = 0;

    records.forEach((r) => {
      if (r.workingHours) {
        totalWorkingHours += r.workingHours;
      }
      if (r.status === 'Present') {
        presentDays++;
      } else if (r.status === 'Late') {
        lateArrivals++;
      } else if (r.status === 'Half Day') {
        halfDays++;
      }
    });

    res.status(200).json({
      success: true,
      data: records,
      stats: {
        totalWorkingHours: Number(totalWorkingHours.toFixed(2)),
        presentDays,
        lateArrivals,
        halfDays,
        totalDays: records.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 5. Admin: View Daily Attendance (Filters & Pagination)
export const getDailyAttendance = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const dateStr = req.query.date as string; // YYYY-MM-DD
    const employeeId = req.query.employeeId as string;
    const department = req.query.department as string;
    const search = req.query.search as string;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (dateStr) {
      where.attendanceDate = new Date(`${dateStr}T00:00:00.000Z`);
    }

    if (employeeId) {
      where.employeeId = employeeId;
    }

    if (department || search) {
      where.employee = {};
      if (department) {
        where.employee.department = { equals: department, mode: 'insensitive' };
      }
      if (search) {
        where.employee.OR = [
          { fullName: { contains: search, mode: 'insensitive' } },
          { employeeCode: { contains: search, mode: 'insensitive' } },
        ];
      }
    }

    const [records, totalCount] = await prisma.$transaction([
      prisma.attendance.findMany({
        where,
        skip,
        take: limit,
        include: {
          employee: {
            select: {
              fullName: true,
              employeeCode: true,
              department: true,
              designation: true,
              profilePhoto: true,
            },
          },
        },
        orderBy: {
          attendanceDate: 'desc',
        },
      }),
      prisma.attendance.count({ where }),
    ]);

    // For exporting, we can provide an un-paginated check
    // If limit is -1, return all matches for report downloading
    if (limit === -1) {
      const allRecords = await prisma.attendance.findMany({
        where,
        include: {
          employee: {
            select: {
              fullName: true,
              employeeCode: true,
              department: true,
              designation: true,
            },
          },
        },
        orderBy: {
          attendanceDate: 'desc',
        },
      });
      res.status(200).json({
        success: true,
        data: allRecords,
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: records,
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

// 6. Admin: View Attendance History of Specific Employee
export const getEmployeeAttendance = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { employeeId } = req.params;
    const month = parseInt(req.query.month as string) || (new Date().getMonth() + 1);
    const year = parseInt(req.query.year as string) || new Date().getFullYear();

    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 1));

    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      res.status(404).json({ success: false, message: 'Employee not found' });
      return;
    }

    const records = await prisma.attendance.findMany({
      where: {
        employeeId,
        attendanceDate: {
          gte: startDate,
          lt: endDate,
        },
      },
      orderBy: {
        attendanceDate: 'asc',
      },
    });

    let totalWorkingHours = 0;
    let lateArrivals = 0;
    let presentDays = 0;
    let halfDays = 0;

    records.forEach((r) => {
      if (r.workingHours) {
        totalWorkingHours += r.workingHours;
      }
      if (r.status === 'Present') {
        presentDays++;
      } else if (r.status === 'Late') {
        lateArrivals++;
      } else if (r.status === 'Half Day') {
        halfDays++;
      }
    });

    res.status(200).json({
      success: true,
      employee,
      data: records,
      stats: {
        totalWorkingHours: Number(totalWorkingHours.toFixed(2)),
        presentDays,
        lateArrivals,
        halfDays,
        totalDays: records.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 7. Admin: Mark Manual Attendance
export const markManualAttendance = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { employeeId, checkInTime, checkOutTime, status, remarks, attendanceDate } = req.body;

    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      res.status(404).json({ success: false, message: 'Employee profile not found' });
      return;
    }

    const parsedDate = new Date(`${attendanceDate}T00:00:00.000Z`);

    const existingRecord = await prisma.attendance.findUnique({
      where: {
        employeeId_attendanceDate: {
          employeeId,
          attendanceDate: parsedDate,
        },
      },
    });

    if (existingRecord) {
      res.status(400).json({
        success: false,
        message: 'Attendance record already exists for this employee on this date',
      });
      return;
    }

    const checkInDate = new Date(checkInTime);
    let checkOutDate: Date | null = null;
    let workingHours: number | null = null;

    if (checkOutTime) {
      checkOutDate = new Date(checkOutTime);
      workingHours = calculateHours(checkInDate, checkOutDate);
    }

    const attendance = await prisma.attendance.create({
      data: {
        employeeId,
        checkInTime: checkInDate,
        checkOutTime: checkOutDate,
        workingHours,
        attendanceDate: parsedDate,
        status,
        remarks: remarks || null,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Attendance marked manually successfully',
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

// 8. Admin: Correct Attendance (PUT /api/admin/attendance/:id)
export const correctAttendance = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { checkInTime, checkOutTime, status, remarks, attendanceDate } = req.body;

    const record = await prisma.attendance.findUnique({
      where: { id },
    });

    if (!record) {
      res.status(404).json({ success: false, message: 'Attendance record not found' });
      return;
    }

    const checkInDate = new Date(checkInTime);
    let checkOutDate: Date | null = null;
    let workingHours: number | null = null;

    if (checkOutTime) {
      checkOutDate = new Date(checkOutTime);
      workingHours = calculateHours(checkInDate, checkOutDate);
    }

    const parsedDate = new Date(`${attendanceDate}T00:00:00.000Z`);

    // Ensure we don't violate unique constraint if date is changing
    if (parsedDate.getTime() !== record.attendanceDate.getTime()) {
      const duplicate = await prisma.attendance.findFirst({
        where: {
          employeeId: record.employeeId,
          attendanceDate: parsedDate,
          id: { not: id },
        },
      });

      if (duplicate) {
        res.status(400).json({
          success: false,
          message: 'Another attendance record already exists for this date',
        });
        return;
      }
    }

    const updatedRecord = await prisma.attendance.update({
      where: { id },
      data: {
        checkInTime: checkInDate,
        checkOutTime: checkOutDate,
        workingHours,
        attendanceDate: parsedDate,
        status,
        remarks: remarks || null,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Attendance record corrected successfully',
      data: updatedRecord,
    });
  } catch (error) {
    next(error);
  }
};

// 9. Admin: Delete Attendance
export const deleteAttendance = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const record = await prisma.attendance.findUnique({
      where: { id },
    });

    if (!record) {
      res.status(404).json({ success: false, message: 'Attendance record not found' });
      return;
    }

    await prisma.attendance.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Attendance record deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
