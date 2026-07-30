import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Users,
  UserCheck,
  UserX,
  Plus,
  ArrowRight,
  TrendingUp,
  Briefcase
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  department: string;
  designation: string;
  joiningDate: string;
  status: string;
}

interface Stats {
  total: number;
  active: number;
  inactive: number;
  recent: Employee[];
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await api.get('/employees/stats');
        if (response.data.success) {
          setStats(response.data.stats);
        }
      } catch (err) {
        console.error('Failed to load dashboard statistics', err);
        setError(true);
        toast.error('Could not load system statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-10 h-10 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 shadow-glass">
        <p className="text-red-500 font-semibold text-lg">Error Loading Dashboard</p>
        <p className="text-slate-500 text-sm mt-1">Please make sure your database and server are running.</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-brand-500 text-white rounded-xl font-semibold hover:bg-brand-600 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">System Metrics</h1>
          <p className="text-slate-500 text-sm sm:text-base mt-1">Real-time breakdown of WorkForce Pro database.</p>
        </div>
        <button
          onClick={() => navigate('/admin/employees?add=true')}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 transition-all duration-200 text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Employee</span>
        </button>
      </div>

      {/* Grid of counter cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Total Employees */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-5 hover:shadow-card-hover transition-all duration-300">
          <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center text-brand-600">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase text-xs tracking-wider">Total Headcount</span>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{stats.total}</h3>
          </div>
        </div>

        {/* Active Employees */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-5 hover:shadow-card-hover transition-all duration-300">
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
            <UserCheck className="w-7 h-7" />
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase text-xs tracking-wider">Active Staff</span>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{stats.active}</h3>
          </div>
        </div>

        {/* Inactive Employees */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-glass flex items-center gap-5 hover:shadow-card-hover transition-all duration-300">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500">
            <UserX className="w-7 h-7" />
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase text-xs tracking-wider">Inactive Staff</span>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{stats.inactive}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent hires list - occupies 2 cols */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-glass overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Recent Employee Additions</h3>
              <p className="text-xs text-slate-500">Latest employee registrations added to directory</p>
            </div>
            <Link
              to="/admin/employees"
              className="flex items-center gap-1.5 text-sm font-semibold text-brand-500 hover:text-brand-600 transition"
            >
              <span>View Directory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 flex-1 overflow-x-auto">
            {stats.recent.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <Users className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                <span>No employees added yet. Click &quot;Add New Employee&quot; to seed!</span>
              </div>
            ) : (
              stats.recent.map((emp) => (
                <div
                  key={emp.id}
                  className="px-6 py-4 flex items-center justify-between min-w-[500px] hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-600 font-bold flex items-center justify-center text-sm shrink-0">
                      {emp.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{emp.fullName}</p>
                      <p className="text-xs text-slate-400">{emp.employeeCode}</p>
                    </div>
                  </div>

                  <div className="text-left w-32">
                    <p className="text-sm font-medium text-slate-700 truncate">{emp.designation}</p>
                    <p className="text-xs text-slate-400 truncate">{emp.department}</p>
                  </div>

                  <div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        emp.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </div>

                  <div>
                    <button
                      onClick={() => navigate(`/admin/employees?view=${emp.id}`)}
                      className="px-3 py-1.5 border border-slate-200 hover:border-brand-500 hover:text-brand-500 rounded-lg text-xs font-semibold text-slate-600 transition"
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Stats card panel - occupies 1 col */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-glass p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Quick Stats</h3>
            <p className="text-xs text-slate-400 mt-0.5">Summary of directory distributions</p>
          </div>

          <div className="my-6 space-y-4">
            {/* Active percentage progress bar */}
            <div>
              <div className="flex justify-between items-center text-xs font-semibold text-slate-600 mb-1.5">
                <span>Active Ratio</span>
                <span>
                  {stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${stats.total > 0 ? (stats.active / stats.total) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            {/* Department stats helper */}
            <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
              <div className="flex gap-2.5 items-start">
                <TrendingUp className="w-5 h-5 text-brand-500 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-slate-700">Engineering & HR</p>
                  <p className="text-[11px] text-slate-400">Represent the majority of organizational roles.</p>
                </div>
              </div>
              <div className="flex gap-2.5 items-start">
                <Briefcase className="w-5 h-5 text-brand-500 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-slate-700">Auto Code Assignment</p>
                  <p className="text-[11px] text-slate-400">All registered profiles receive sequenced code IDs.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-xs text-slate-400">
            <span>WorkForce Pro v1.0.0</span>
            <span>Local DB Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
