import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Edit,
  Trash2,
  Plus,
  X,
  Hourglass
} from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeDetail {
  id: string;
  fullName: string;
  employeeCode: string;
  department: string;
  designation: string;
  email: string;
  status: string;
}

interface AttendanceRecord {
  id: string;
  checkInTime: string;
  checkOutTime: string | null;
  workingHours: number | null;
  attendanceDate: string;
  status: string;
  remarks: string | null;
}

interface MonthlyStats {
  totalWorkingHours: number;
  presentDays: number;
  lateArrivals: number;
  halfDays: number;
  totalDays: number;
}

const EmployeeAttendanceDetails: React.FC = () => {
  const { employeeId } = useParams<{ employeeId: string }>();
  const navigate = useNavigate();
  
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState<MonthlyStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);

  // Form States
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formCheckIn, setFormCheckIn] = useState('');
  const [formCheckOut, setFormCheckOut] = useState('');
  const [formStatus, setFormStatus] = useState<'Present' | 'Late' | 'Half Day' | 'Absent'>('Present');
  const [formRemarks, setFormRemarks] = useState('');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get(
        `/admin/attendance/${employeeId}?month=${selectedMonth}&year=${selectedYear}`
      );
      if (res.data.success) {
        setEmployee(res.data.employee);
        setRecords(res.data.data);
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error('Failed to load employee attendance history', err);
      toast.error('Could not load history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (employeeId) {
      fetchHistory();
    }
  }, [employeeId, selectedMonth, selectedYear]);

  const handleDeleteRecord = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      const res = await api.delete(`/admin/attendance/${id}`);
      if (res.data.success) {
        toast.success('Record deleted successfully');
        fetchHistory();
      }
    } catch (err) {
      console.error('Delete attendance record error', err);
      toast.error('Failed to delete record');
    }
  };

  const handleAddAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCheckIn) {
      toast.error('Please specify check-in time');
      return;
    }

    try {
      const checkInISO = new Date(`${formDate}T${formCheckIn}:00`).toISOString();
      const checkOutISO = formCheckOut
        ? new Date(`${formDate}T${formCheckOut}:00`).toISOString()
        : null;

      const res = await api.post('/admin/attendance', {
        employeeId,
        attendanceDate: formDate,
        checkInTime: checkInISO,
        checkOutTime: checkOutISO,
        status: formStatus,
        remarks: formRemarks,
      });

      if (res.data.success) {
        toast.success('Attendance recorded');
        setShowAddModal(false);
        setFormCheckIn('');
        setFormCheckOut('');
        setFormRemarks('');
        fetchHistory();
      }
    } catch (err: any) {
      console.error('Add attendance error', err);
      const msg = err.response?.data?.message || 'Failed to add attendance';
      toast.error(msg);
    }
  };

  const openEditModal = (record: AttendanceRecord) => {
    setSelectedRecord(record);
    
    const recordDate = record.attendanceDate.split('T')[0];
    setFormDate(recordDate);

    const checkInTime = new Date(record.checkInTime);
    const inHour = String(checkInTime.getHours()).padStart(2, '0');
    const inMin = String(checkInTime.getMinutes()).padStart(2, '0');
    setFormCheckIn(`${inHour}:${inMin}`);

    if (record.checkOutTime) {
      const checkOutTime = new Date(record.checkOutTime);
      const outHour = String(checkOutTime.getHours()).padStart(2, '0');
      const outMin = String(checkOutTime.getMinutes()).padStart(2, '0');
      setFormCheckOut(`${outHour}:${outMin}`);
    } else {
      setFormCheckOut('');
    }

    setFormStatus(record.status as any);
    setFormRemarks(record.remarks || '');
    setShowEditModal(true);
  };

  const handleCorrectAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    if (!formCheckIn) {
      toast.error('Check-in time is required');
      return;
    }

    try {
      const checkInISO = new Date(`${formDate}T${formCheckIn}:00`).toISOString();
      const checkOutISO = formCheckOut
        ? new Date(`${formDate}T${formCheckOut}:00`).toISOString()
        : null;

      const res = await api.put(`/admin/attendance/${selectedRecord.id}`, {
        attendanceDate: formDate,
        checkInTime: checkInISO,
        checkOutTime: checkOutISO,
        status: formStatus,
        remarks: formRemarks,
      });

      if (res.data.success) {
        toast.success('Attendance record corrected');
        setShowEditModal(false);
        fetchHistory();
      }
    } catch (err: any) {
      console.error('Correct attendance error', err);
      const msg = err.response?.data?.message || 'Failed to correct record';
      toast.error(msg);
    }
  };

  const getStatusColor = (status: string) => {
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

  const getCalendarDotColor = (status: string) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-500';
      case 'Late':
        return 'bg-amber-500';
      case 'Half Day':
        return 'bg-orange-500';
      case 'Absent':
        return 'bg-rose-500';
      default:
        return 'bg-slate-300';
    }
  };

  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const firstDayIndex = new Date(selectedYear, selectedMonth - 1, 1).getDay();

  const getRecordForDay = (day: number) => {
    return records.find((r) => {
      const dateObj = new Date(r.attendanceDate);
      return dateObj.getUTCDate() === day;
    });
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading && !employee) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-10 h-10 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin/attendance')}
            className="p-2 border border-slate-200 hover:bg-slate-100 text-slate-500 rounded-xl transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
              {employee?.fullName}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              {employee?.designation} • {employee?.department} • {employee?.employeeCode}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setFormDate(new Date().toISOString().split('T')[0]);
              setFormCheckIn('');
              setFormCheckOut('');
              setFormRemarks('');
              setFormStatus('Present');
              setShowAddModal(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 transition-all duration-200 text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Record</span>
          </button>
        </div>
      </div>

      {/* Monthly Filters */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-brand-500 shrink-0" />
          <h3 className="text-sm font-bold text-slate-800">Monthly Period</h3>
        </div>

        <div className="flex gap-3">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
          >
            {monthNames.map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
          >
            {Array.from({ length: 5 }).map((_, i) => {
              const yr = new Date().getFullYear() - 2 + i;
              return (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Quick stats counter */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-4 hover:shadow-card-hover transition-all duration-300">
            <div className="w-11 h-11 bg-brand-50 rounded-2xl flex items-center justify-center text-brand-600 shrink-0">
              <Hourglass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 font-semibold text-[9px] uppercase tracking-wider block">Hours Logged</span>
              <h3 className="text-lg font-extrabold text-slate-800 mt-0.5">{stats.totalWorkingHours}h</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-4 hover:shadow-card-hover transition-all duration-300">
            <div className="w-11 h-11 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 font-semibold text-[9px] uppercase tracking-wider block">Present</span>
              <h3 className="text-lg font-extrabold text-slate-800 mt-0.5">{stats.presentDays} days</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-4 hover:shadow-card-hover transition-all duration-300">
            <div className="w-11 h-11 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 font-semibold text-[9px] uppercase tracking-wider block">Late arrivals</span>
              <h3 className="text-lg font-extrabold text-slate-800 mt-0.5">{stats.lateArrivals} times</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-4 hover:shadow-card-hover transition-all duration-300">
            <div className="w-11 h-11 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 font-semibold text-[9px] uppercase tracking-wider block">Half Days</span>
              <h3 className="text-lg font-extrabold text-slate-800 mt-0.5">{stats.halfDays} days</h3>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Calendar view vs Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Card (1 Col) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-glass flex flex-col">
          <h3 className="text-sm font-bold text-slate-800 pb-4 border-b border-slate-100">Visual Tracker</h3>

          <div className="grid grid-cols-7 gap-y-2.5 gap-x-1 mt-4 text-center">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
              <span key={day} className="text-[10px] font-bold text-slate-400 uppercase">
                {day}
              </span>
            ))}

            {Array.from({ length: firstDayIndex }).map((_, index) => (
              <div key={`offset-${index}`} className="h-9"></div>
            ))}

            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const record = getRecordForDay(day);

              return (
                <div
                  key={`day-${day}`}
                  className="h-9 flex flex-col justify-between items-center py-1 rounded-lg relative hover:bg-slate-50 cursor-pointer"
                  title={record ? `Status: ${record.status}` : 'No record'}
                >
                  <span className="text-xs font-bold text-slate-700">{day}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      record ? getCalendarDotColor(record.status) : 'bg-transparent'
                    }`}
                  ></span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap justify-center gap-x-3 gap-y-2 text-[9px] font-bold text-slate-400">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Present</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <span>Late</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
              <span>Half Day</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
              <span>Absent</span>
            </div>
          </div>
        </div>

        {/* Detailed logs Table (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-glass overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Attendance Log Entries</h3>
            <p className="text-xs text-slate-400 mt-0.5">Chronological record adjustments</p>
          </div>

          <div className="divide-y divide-slate-100 flex-1 overflow-x-auto">
            {records.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                <span>No attendance records logged for this employee.</span>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 text-[10px] text-slate-400 uppercase font-bold border-b border-slate-100">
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
                      <td className="px-6 py-4 font-bold text-slate-700">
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
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${getStatusColor(r.status)}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 font-medium max-w-[120px] truncate" title={r.remarks || ''}>
                        {r.remarks || '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(r)}
                            className="p-1 border border-slate-100 hover:border-amber-500 text-slate-400 hover:text-amber-500 rounded-lg transition"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteRecord(r.id)}
                            className="p-1 border border-slate-100 hover:border-red-500 text-slate-400 hover:text-red-500 rounded-lg transition"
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
        </div>
      </div>

      {/* Modal 1: Add Record */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100 animate-fade-in">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-base font-bold text-slate-800">Add Attendance Record</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddAttendance} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e: any) => setFormStatus(e.target.value)}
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
                    value={formCheckIn}
                    onChange={(e) => setFormCheckIn(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Check Out Time</label>
                  <input
                    type="time"
                    value={formCheckOut}
                    onChange={(e) => setFormCheckOut(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Remarks</label>
                <textarea
                  placeholder="Reason..."
                  value={formRemarks}
                  onChange={(e) => setFormRemarks(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700 h-16 resize-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl shadow-md transition"
                >
                  Add Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Edit Record */}
      {showEditModal && selectedRecord && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100 animate-fade-in">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-base font-bold text-slate-800">Correct Record</h3>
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
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e: any) => setFormStatus(e.target.value)}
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
                    value={formCheckIn}
                    onChange={(e) => setFormCheckIn(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Check Out Time</label>
                  <input
                    type="time"
                    value={formCheckOut}
                    onChange={(e) => setFormCheckOut(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 text-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Remarks</label>
                <textarea
                  placeholder="Reason..."
                  value={formRemarks}
                  onChange={(e) => setFormRemarks(e.target.value)}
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

export default EmployeeAttendanceDetails;
