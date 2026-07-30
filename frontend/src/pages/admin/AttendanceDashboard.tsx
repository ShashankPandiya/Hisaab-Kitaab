import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  Calendar,
  Search,
  Download,
  Plus,
  Edit,
  Trash2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeSummary {
  id: string;
  fullName: string;
  employeeCode: string;
  department: string;
  designation: string;
}

interface AttendanceRecord {
  id: string;
  employeeId: string;
  checkInTime: string;
  checkOutTime: string | null;
  workingHours: number | null;
  attendanceDate: string;
  status: string;
  remarks: string | null;
  employee: EmployeeSummary;
}

const AdminAttendanceDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // defaults to today
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const limit = 10;

  // Modal States
  const [showManualModal, setShowManualModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);

  // Manual Form States
  const [manualEmpId, setManualEmpId] = useState('');
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualCheckIn, setManualCheckIn] = useState('');
  const [manualCheckOut, setManualCheckOut] = useState('');
  const [manualStatus, setManualStatus] = useState<'Present' | 'Late' | 'Half Day' | 'Absent'>('Present');
  const [manualRemarks, setManualRemarks] = useState('');

  // Edit/Correct Form States
  const [editDate, setEditDate] = useState('');
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editStatus, setEditStatus] = useState<'Present' | 'Late' | 'Half Day' | 'Absent'>('Present');
  const [editRemarks, setEditRemarks] = useState('');

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const res = await api.get(
        `/admin/attendance?search=${search}&department=${department}&date=${date}&page=${currentPage}&limit=${limit}`
      );
      if (res.data.success) {
        setRecords(res.data.data);
        setTotalPages(res.data.pagination.totalPages);
        setTotalItems(res.data.pagination.totalItems);
      }
    } catch (err) {
      console.error('Failed to fetch attendance logs', err);
      toast.error('Could not load attendance logs');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeesList = async () => {
    try {
      const res = await api.get('/employees?limit=200'); // Fetch up to 200 employees for the list dropdown
      if (res.data.success) {
        setEmployees(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load employees list', err);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [currentPage, date, department]); // Fetch on filters changes

  useEffect(() => {
    fetchEmployeesList();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchRecords();
  };

  const handleClearFilters = () => {
    setSearch('');
    setDepartment('');
    setDate('');
    setCurrentPage(1);
    // Explicit trigger since setStates are async
    setTimeout(() => {
      fetchRecords();
    }, 50);
  };

  const handleDeleteRecord = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this attendance record?')) return;
    try {
      const res = await api.delete(`/admin/attendance/${id}`);
      if (res.data.success) {
        toast.success('Attendance record deleted successfully');
        fetchRecords();
      }
    } catch (err) {
      console.error('Delete attendance record error', err);
      toast.error('Failed to delete attendance record');
    }
  };

  const handleMarkManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualEmpId) {
      toast.error('Please select an employee');
      return;
    }
    if (!manualCheckIn) {
      toast.error('Please specify check-in time');
      return;
    }

    try {
      // Form ISO DateTimes
      const checkInISO = new Date(`${manualDate}T${manualCheckIn}:00`).toISOString();
      const checkOutISO = manualCheckOut
        ? new Date(`${manualDate}T${manualCheckOut}:00`).toISOString()
        : null;

      const res = await api.post('/admin/attendance', {
        employeeId: manualEmpId,
        attendanceDate: manualDate,
        checkInTime: checkInISO,
        checkOutTime: checkOutISO,
        status: manualStatus,
        remarks: manualRemarks,
      });

      if (res.data.success) {
        toast.success('Attendance marked manually');
        setShowManualModal(false);
        // Reset manual states
        setManualEmpId('');
        setManualCheckIn('');
        setManualCheckOut('');
        setManualRemarks('');
        fetchRecords();
      }
    } catch (err: any) {
      console.error('Manual attendance mark error', err);
      const msg = err.response?.data?.message || 'Failed to mark attendance';
      toast.error(msg);
    }
  };

  const openEditModal = (record: AttendanceRecord) => {
    setSelectedRecord(record);
    
    // Format YYYY-MM-DD from database timestamp
    const recordDate = record.attendanceDate.split('T')[0];
    setEditDate(recordDate);

    // Format HH:MM from ISO string
    const checkInTime = new Date(record.checkInTime);
    const inHour = String(checkInTime.getHours()).padStart(2, '0');
    const inMin = String(checkInTime.getMinutes()).padStart(2, '0');
    setEditCheckIn(`${inHour}:${inMin}`);

    if (record.checkOutTime) {
      const checkOutTime = new Date(record.checkOutTime);
      const outHour = String(checkOutTime.getHours()).padStart(2, '0');
      const outMin = String(checkOutTime.getMinutes()).padStart(2, '0');
      setEditCheckOut(`${outHour}:${outMin}`);
    } else {
      setEditCheckOut('');
    }

    setEditStatus(record.status as any);
    setEditRemarks(record.remarks || '');
    setShowEditModal(true);
  };

  const handleCorrectAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    if (!editCheckIn) {
      toast.error('Check-in time is required');
      return;
    }

    try {
      const checkInISO = new Date(`${editDate}T${editCheckIn}:00`).toISOString();
      const checkOutISO = editCheckOut
        ? new Date(`${editDate}T${editCheckOut}:00`).toISOString()
        : null;

      const res = await api.put(`/admin/attendance/${selectedRecord.id}`, {
        attendanceDate: editDate,
        checkInTime: checkInISO,
        checkOutTime: checkOutISO,
        status: editStatus,
        remarks: editRemarks,
      });

      if (res.data.success) {
        toast.success('Attendance record corrected successfully');
        setShowEditModal(false);
        fetchRecords();
      }
    } catch (err: any) {
      console.error('Correct attendance error', err);
      const msg = err.response?.data?.message || 'Failed to correct attendance';
      toast.error(msg);
    }
  };

  const handleExportCSV = async () => {
    try {
      toast.loading('Preparing report export...', { id: 'csv-export' });
      // Fetch all records for the current filters (limit = -1 returns all matches unpaginated)
      const res = await api.get(
        `/admin/attendance?search=${search}&department=${department}&date=${date}&limit=-1`
      );
      if (res.data.success) {
        const recordsToExport = res.data.data;
        if (recordsToExport.length === 0) {
          toast.error('No records found to export', { id: 'csv-export' });
          return;
        }

        const headers = ['Employee Code', 'Employee Name', 'Department', 'Designation', 'Date', 'Check In', 'Check Out', 'Working Hours', 'Status', 'Remarks'];
        const rows = recordsToExport.map((r: AttendanceRecord) => [
          r.employee?.employeeCode || '',
          r.employee?.fullName || '',
          r.employee?.department || '',
          r.employee?.designation || '',
          r.attendanceDate.split('T')[0],
          new Date(r.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          r.checkOutTime
            ? new Date(r.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : 'Check-Out Pending',
          r.workingHours !== null ? r.workingHours.toFixed(2) : '0.00',
          r.status,
          r.remarks || ''
        ]);

        const csvContent = [
          headers.join(','),
          ...rows.map((row: any[]) => row.map((val: string) => `"${val.replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Attendance_Report_${date || 'all'}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success('Attendance report exported successfully!', { id: 'csv-export' });
      }
    } catch (err) {
      console.error('Failed to export CSV', err);
      toast.error('Failed to export CSV report', { id: 'csv-export' });
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Late':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Half Day':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Absent':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Attendance Logs</h1>
          <p className="text-slate-500 text-sm sm:text-base mt-1">Review, filter, and adjust employee punches.</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 font-semibold transition-all duration-200 text-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setShowManualModal(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 transition-all duration-200 text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Mark Manual</span>
          </button>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          {/* Employee search */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Search Employee</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Name or code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* Department Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
            >
              <option value="">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Human Resources">Human Resources</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="Finance">Finance</option>
              <option value="Design">Design</option>
              <option value="Operations">Operations</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Select Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
            />
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2.5 bg-brand-50 hover:bg-brand-100 text-brand-600 font-bold rounded-xl text-xs flex-1 transition"
            >
              Apply Filter
            </button>
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-3 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-500 font-semibold rounded-xl text-xs transition"
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {/* Main Grid Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-glass overflow-hidden flex flex-col">
        <div className="divide-y divide-slate-100 flex-1 overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="w-8 h-8 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin"></div>
            </div>
          ) : records.length === 0 ? (
            <div className="p-16 text-center text-slate-400">
              <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-2" />
              <p className="font-bold text-slate-700 text-sm">No Attendance Records Found</p>
              <p className="text-slate-400 text-xs mt-1">Try modifying your filter options or mark manual attendance.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-slate-50 text-[10px] text-slate-400 uppercase font-bold border-b border-slate-100">
                  <th className="px-6 py-3.5">Employee</th>
                  <th className="px-6 py-3.5">Department</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Check In</th>
                  <th className="px-6 py-3.5">Check Out</th>
                  <th className="px-6 py-3.5">Hours</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Remarks</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => (
                  <tr key={r.id} className="text-xs hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-brand-100 text-brand-600 font-bold flex items-center justify-center text-xs shrink-0">
                          {r.employee?.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-700">{r.employee?.fullName}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">{r.employee?.employeeCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-semibold">
                      {r.employee?.department}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-600">
                      {r.attendanceDate.split('T')[0]}
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-semibold">
                      {new Date(r.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-semibold">
                      {r.checkOutTime
                        ? new Date(r.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : <span className="text-amber-500 italic">Check-Out Pending</span>}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">
                      {r.workingHours !== null ? `${r.workingHours.toFixed(2)} hrs` : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${getStatusBadgeClass(r.status)}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 font-medium max-w-[120px] truncate" title={r.remarks || ''}>
                      {r.remarks || '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/admin/attendance/${r.employeeId}`)}
                          className="p-1.5 border border-slate-100 hover:border-brand-500 text-slate-400 hover:text-brand-500 rounded-lg transition"
                          title="View Employee History"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openEditModal(r)}
                          className="p-1.5 border border-slate-100 hover:border-amber-500 text-slate-400 hover:text-amber-500 rounded-lg transition"
                          title="Correct Record"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteRecord(r.id)}
                          className="p-1.5 border border-slate-100 hover:border-red-500 text-slate-400 hover:text-red-500 rounded-lg transition"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Table Footer / Pagination */}
        {!loading && totalItems > 0 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {(currentPage - 1) * limit + 1} to {Math.min(currentPage * limit, totalItems)} of {totalItems} logs
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white text-slate-500 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <span className="font-bold text-slate-700 px-2">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white text-slate-500 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal 1: Mark Manual Attendance */}
      {showManualModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100 animate-fade-in">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-base font-bold text-slate-800">Mark Manual Attendance</h3>
              <button
                onClick={() => setShowManualModal(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleMarkManual} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Select Employee</label>
                <select
                  value={manualEmpId}
                  onChange={(e) => setManualEmpId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                  required
                >
                  <option value="">Choose employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName} ({emp.employeeCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Date</label>
                  <input
                    type="date"
                    value={manualDate}
                    onChange={(e) => setManualDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status</label>
                  <select
                    value={manualStatus}
                    onChange={(e: any) => setManualStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                  >
                    <option value="Present">Present</option>
                    <option value="Late">Late</option>
                    <option value="Half Day">Half Day</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Check In Time</label>
                  <input
                    type="time"
                    value={manualCheckIn}
                    onChange={(e) => setManualCheckIn(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Check Out Time (Optional)</label>
                  <input
                    type="time"
                    value={manualCheckOut}
                    onChange={(e) => setManualCheckOut(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Remarks</label>
                <textarea
                  placeholder="Reason for manual entry..."
                  value={manualRemarks}
                  onChange={(e) => setManualRemarks(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700 h-16 resize-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl shadow-md transition"
                >
                  Mark Attendance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Correct Attendance */}
      {showEditModal && selectedRecord && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100 animate-fade-in">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-base font-bold text-slate-800">Correct Attendance</h3>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                  Modifying record for {selectedRecord.employee?.fullName}
                </p>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCorrectAttendance} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Date</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e: any) => setEditStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                  >
                    <option value="Present">Present</option>
                    <option value="Late">Late</option>
                    <option value="Half Day">Half Day</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Check In Time</label>
                  <input
                    type="time"
                    value={editCheckIn}
                    onChange={(e) => setEditCheckIn(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Check Out Time</label>
                  <input
                    type="time"
                    value={editCheckOut}
                    onChange={(e) => setEditCheckOut(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Remarks</label>
                <textarea
                  placeholder="Reason for correction..."
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700 h-16 resize-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl shadow-md transition"
                >
                  Save Corrections
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAttendanceDashboard;
