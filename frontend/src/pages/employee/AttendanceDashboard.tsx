import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  Clock,
  Play,
  Square,
  Calendar,
  AlertCircle,
  CheckCircle,
  Hourglass,
  ArrowLeft,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';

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

const EmployeeAttendanceDashboard: React.FC = () => {
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState<MonthlyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [showRemarksInput, setShowRemarksInput] = useState(false);

  // Time ticking state
  const [currentTime, setCurrentTime] = useState(new Date());

  // Calendar navigation state
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Get today's attendance status
      const todayRes = await api.get('/attendance/me');
      if (todayRes.data.success) {
        setTodayRecord(todayRes.data.data);
      }

      // Get monthly history & stats
      const historyRes = await api.get(`/attendance/history?month=${selectedMonth}&year=${selectedYear}`);
      if (historyRes.data.success) {
        setRecords(historyRes.data.data);
        setStats(historyRes.data.stats);
      }
    } catch (err) {
      console.error('Failed to load attendance details', err);
      toast.error('Could not load attendance details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedMonth, selectedYear]);

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const response = await api.post('/attendance/check-in', { remarks });
      if (response.data.success) {
        toast.success('Successfully checked in!');
        setTodayRecord(response.data.data);
        setRemarks('');
        setShowRemarksInput(false);
        fetchData();
      }
    } catch (err: any) {
      console.error('Check-in error', err);
      const errMsg = err.response?.data?.message || 'Check-in failed';
      toast.error(errMsg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!window.confirm('Are you sure you want to Check Out?')) return;
    setActionLoading(true);
    try {
      const response = await api.post('/attendance/check-out');
      if (response.data.success) {
        toast.success('Successfully checked out!');
        setTodayRecord(response.data.data);
        fetchData();
      }
    } catch (err: any) {
      console.error('Check-out error', err);
      const errMsg = err.response?.data?.message || 'Check-out failed';
      toast.error(errMsg);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  // Calendar rendering helpers
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const firstDayIndex = new Date(selectedYear, selectedMonth - 1, 1).getDay(); // 0 is Sunday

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

  if (loading && records.length === 0) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-10 h-10 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Determine current Check-in limits: Office start is 9:00 AM
  const formattedTime = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-6">
      {/* Upper Status Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Real-time Clock Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-glass flex flex-col justify-between hover:shadow-card-hover transition-all duration-300">
          <div>
            <div className="flex items-center justify-between text-slate-400 font-semibold uppercase text-xs tracking-wider">
              <span>Time Clock</span>
              <Clock className="w-4 h-4 text-brand-500" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight mt-3">{formattedTime}</h2>
            <p className="text-slate-500 text-xs mt-1.5 font-medium">{formattedDate}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-400">
            <span>Shift starts: 09:00 AM</span>
          </div>
        </div>

        {/* Action Punch Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-glass flex flex-col justify-between hover:shadow-card-hover transition-all duration-300 md:col-span-2">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <span className="text-slate-400 font-semibold uppercase text-xs tracking-wider">Attendance Console</span>
              <h3 className="text-xl font-bold text-slate-800 mt-1">
                {!todayRecord
                  ? 'Ready to Check In'
                  : !todayRecord.checkOutTime
                  ? 'Currently Checked In'
                  : 'Shift Completed Today'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {!todayRecord
                  ? 'Punch in below to log your arrival.'
                  : !todayRecord.checkOutTime
                  ? `Checked in at ${new Date(todayRecord.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
                  : 'You have logged your attendance for the day.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {!todayRecord ? (
                <>
                  {!showRemarksInput ? (
                    <button
                      onClick={() => setShowRemarksInput(true)}
                      className="flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 transition-all duration-200 text-sm"
                      disabled={actionLoading}
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Check In</span>
                    </button>
                  ) : (
                    <form onSubmit={handleCheckIn} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full max-w-md">
                      <input
                        type="text"
                        placeholder="Remarks (optional)..."
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-500 flex-1 min-w-[150px]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold rounded-xl"
                          disabled={actionLoading}
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowRemarksInput(false);
                            setRemarks('');
                          }}
                          className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-xl"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </>
              ) : !todayRecord.checkOutTime ? (
                <button
                  onClick={handleCheckOut}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold shadow-lg shadow-red-500/20 hover:shadow-red-500/30 transition-all duration-200 text-sm"
                  disabled={actionLoading}
                >
                  <Square className="w-4 h-4 fill-white" />
                  <span>Check Out</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>Logged Out</span>
                </span>
              )}
            </div>
          </div>

          {/* Today's log display */}
          {todayRecord && (
            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Punch In</p>
                <p className="text-sm font-bold text-slate-700 mt-0.5">
                  {new Date(todayRecord.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Punch Out</p>
                <p className="text-sm font-bold text-slate-700 mt-0.5">
                  {todayRecord.checkOutTime
                    ? new Date(todayRecord.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : 'Pending'}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Status</p>
                <span className={`inline-flex items-center px-2 py-0.5 mt-0.5 rounded-full text-xs font-bold border ${getStatusColor(todayRecord.status)}`}>
                  {todayRecord.status}
                </span>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Working Hours</p>
                <p className="text-sm font-bold text-slate-700 mt-0.5">
                  {todayRecord.workingHours !== null ? `${todayRecord.workingHours} hrs` : 'Calculating...'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid of counter cards for Monthly Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-4 hover:shadow-card-hover transition-all duration-300">
            <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center text-brand-600 shrink-0">
              <Hourglass className="w-6 h-6" />
            </div>
            <div>
              <span className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider block">Hours Logged</span>
              <h3 className="text-xl font-extrabold text-slate-800 mt-0.5">{stats.totalWorkingHours}h</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-4 hover:shadow-card-hover transition-all duration-300">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <span className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider block">Present (On-Time)</span>
              <h3 className="text-xl font-extrabold text-slate-800 mt-0.5">{stats.presentDays} days</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-4 hover:shadow-card-hover transition-all duration-300">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <span className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider block">Late Arrivals</span>
              <h3 className="text-xl font-extrabold text-slate-800 mt-0.5">{stats.lateArrivals} times</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-4 hover:shadow-card-hover transition-all duration-300">
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <span className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider block">Half Days Logged</span>
              <h3 className="text-xl font-extrabold text-slate-800 mt-0.5">{stats.halfDays} days</h3>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area: Calendar vs Log Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Calendar View (1 Col) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-glass flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-800">Attendance Calendar</h3>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-700 min-w-[100px] text-center">
                {monthNames[selectedMonth - 1]} {selectedYear}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-y-2.5 gap-x-1 mt-4 text-center">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
              <span key={day} className="text-[10px] font-bold text-slate-400 uppercase">
                {day}
              </span>
            ))}

            {/* Offset slots */}
            {Array.from({ length: firstDayIndex }).map((_, index) => (
              <div key={`offset-${index}`} className="h-9"></div>
            ))}

            {/* Monthly day slots */}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const record = getRecordForDay(day);
              const isToday =
                new Date().getDate() === day &&
                new Date().getMonth() + 1 === selectedMonth &&
                new Date().getFullYear() === selectedYear;

              return (
                <div
                  key={`day-${day}`}
                  className={`h-9 flex flex-col justify-between items-center py-1 rounded-lg relative hover:bg-slate-50 group cursor-pointer ${
                    isToday ? 'border border-brand-500 bg-brand-50/10' : ''
                  }`}
                  title={record ? `Status: ${record.status}${record.remarks ? ` - Remarks: ${record.remarks}` : ''}` : 'No entry'}
                >
                  <span className={`text-xs font-bold ${isToday ? 'text-brand-600' : 'text-slate-700'}`}>
                    {day}
                  </span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      record ? getCalendarDotColor(record.status) : 'bg-transparent'
                    }`}
                  ></span>
                </div>
              );
            })}
          </div>

          {/* Legend indicators */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] font-bold text-slate-400">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Present</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>Late</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-orange-500"></span>
              <span>Half Day</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              <span>Absent</span>
            </div>
          </div>
        </div>

        {/* Attendance Log Table (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-glass overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-800">Monthly Attendance History</h3>
            <p className="text-xs text-slate-500 mt-0.5">Chronological record logs for current selected month</p>
          </div>

          <div className="divide-y divide-slate-100 flex-1 overflow-x-auto">
            {records.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                <span>No attendance records logged for this month.</span>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 text-[10px] text-slate-400 uppercase font-bold border-b border-slate-100">
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Check In</th>
                    <th className="px-6 py-3.5">Check Out</th>
                    <th className="px-6 py-3.5">Working Hours</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((r) => (
                    <tr key={r.id} className="text-xs hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4 font-bold text-slate-700">
                        {new Date(r.attendanceDate).toLocaleDateString([], {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-semibold">
                        {new Date(r.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-semibold">
                        {r.checkOutTime
                          ? new Date(r.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : <span className="text-amber-500 italic">Check-Out Pending</span>}
                      </td>
                      <td className="px-6 py-4 text-slate-700 font-bold">
                        {r.workingHours !== null ? `${r.workingHours.toFixed(2)} hrs` : '-'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${getStatusColor(r.status)}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 font-medium max-w-[150px] truncate" title={r.remarks || ''}>
                        {r.remarks || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeAttendanceDashboard;
