import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import EmployeeDetails from './EmployeeDetails';
import EmployeeForm from './EmployeeForm';
import {
  Search,
  Plus,
  Edit,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  UserMinus,
  Mail,
  Phone
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  status: string;
}

const EmployeeList: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // Search & Filter State
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState(searchParams.get('department') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'));
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Side Drawer Draw-State based on query parameters
  const activeViewId = searchParams.get('view');
  const activeEditId = searchParams.get('edit');
  const isAdding = searchParams.get('add') === 'true';

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await api.get('/employees', {
        params: {
          search,
          department,
          status,
          page,
          limit: 8,
        },
      });

      if (response.data.success) {
        setEmployees(response.data.data);
        setTotalPages(response.data.pagination.totalPages);
        setTotalItems(response.data.pagination.totalItems);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load employee directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
    // Sync queries to URL search params
    const newParams: any = { page: page.toString() };
    if (search) newParams.search = search;
    if (department) newParams.department = department;
    if (status) newParams.status = status;
    // Keep active views/drawers open
    if (activeViewId) newParams.view = activeViewId;
    if (activeEditId) newParams.edit = activeEditId;
    if (isAdding) newParams.add = 'true';
    
    setSearchParams(newParams);
  }, [search, department, status, page]);

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      const toastId = toast.loading('Deleting employee...');
      try {
        const response = await api.delete(`/employees/${id}`);
        if (response.data.success) {
          toast.success('Employee deleted successfully', { id: toastId });
          fetchEmployees();
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to delete employee', { id: toastId });
      }
    }
  };

  const departments = ['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales', 'Design', 'Unassigned'];

  // Navigation helpers that toggle query parameters
  const openView = (id: string) => setSearchParams((prev) => { prev.set('view', id); prev.delete('edit'); prev.delete('add'); return prev; });
  const openEdit = (id: string) => setSearchParams((prev) => { prev.set('edit', id); prev.delete('view'); prev.delete('add'); return prev; });
  const openAdd = () => setSearchParams((prev) => { prev.set('add', 'true'); prev.delete('view'); prev.delete('edit'); return prev; });
  
  const closeDrawers = (shouldRefetch = false) => {
    setSearchParams((prev) => {
      prev.delete('view');
      prev.delete('edit');
      prev.delete('add');
      return prev;
    });
    if (shouldRefetch) {
      fetchEmployees();
    }
  };

  return (
    <div className="flex gap-6 relative h-[calc(100vh-8.5rem)] overflow-hidden">
      {/* Table Section */}
      <div className="flex-1 flex flex-col bg-white rounded-3xl border border-slate-100 shadow-glass overflow-hidden h-full">
        {/* Directory Filter Toolbar */}
        <div className="p-6 border-b border-slate-100 space-y-4 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-800">Employee Directory</h1>
              <p className="text-xs text-slate-500">Manage, search, and audit employee staff directories.</p>
            </div>
            <button
              onClick={openAdd}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition"
            >
              <Plus className="w-4.5 h-4.5" />
              <span>Add Employee</span>
            </button>
          </div>

          {/* Search/Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search name, code, email..."
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 text-slate-700 text-xs border border-transparent rounded-xl focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none transition-all duration-150"
              />
            </div>

            <div className="relative">
              <select
                value={department}
                onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
                className="w-full px-3 py-2.5 bg-slate-50 text-slate-600 text-xs border border-transparent rounded-xl focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none transition-all"
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div className="relative">
              <select
                value={status}
                onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                className="w-full px-3 py-2.5 bg-slate-50 text-slate-600 text-xs border border-transparent rounded-xl focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none transition-all"
              >
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Directory Listing Table */}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-8 h-8 border-4 border-slate-100 border-t-brand-500 rounded-full animate-spin"></div>
            </div>
          ) : employees.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-400">
              <UserMinus className="w-12 h-12 text-slate-300 mb-3" />
              <p className="font-semibold text-slate-700">No employees found</p>
              <p className="text-xs text-slate-400 mt-1">Try adjusting search filters or adding a new record.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Contacts</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-sm">
                          {emp.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{emp.fullName}</p>
                          <p className="text-[11px] text-slate-400 font-medium">{emp.employeeCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <div>
                        <p className="font-semibold text-slate-700">{emp.designation}</p>
                        <p className="text-[11px] text-slate-400 font-medium">{emp.department}</p>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="space-y-1 font-medium">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Mail className="w-3.5 h-3.5" />
                          <span>{emp.email}</span>
                        </div>
                        {emp.phone && (
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Phone className="w-3.5 h-3.5" />
                            <span>{emp.phone}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          emp.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openView(emp.id)}
                          className="p-1.5 border border-slate-100 hover:border-brand-500 hover:text-brand-500 rounded-lg text-slate-500 transition"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(emp.id)}
                          className="p-1.5 border border-slate-100 hover:border-brand-500 hover:text-brand-500 rounded-lg text-slate-500 transition"
                          title="Edit Profile"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(emp.id, emp.fullName)}
                          className="p-1.5 border border-slate-100 hover:border-red-500 hover:text-red-500 rounded-lg text-slate-500 transition"
                          title="Delete Employee"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Directory Pagination bar */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
          <p className="text-slate-500 text-xs font-semibold">
            Showing <span className="font-bold text-slate-800">{employees.length}</span> of{' '}
            <span className="font-bold text-slate-800">{totalItems}</span> employees
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="p-1.5 border border-slate-200 rounded-lg text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white hover:border-slate-300 transition"
            >
              <ChevronLeft className="w-4.5 h-4.5" />
            </button>
            <span className="text-slate-600 text-xs font-bold px-3">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="p-1.5 border border-slate-200 rounded-lg text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white hover:border-slate-300 transition"
            >
              <ChevronRight className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide Drawer Side Panel Panel */}
      {(activeViewId || activeEditId || isAdding) && (
        <div className="w-96 shrink-0 bg-white rounded-3xl border border-slate-200 shadow-2xl h-full overflow-hidden animate-fade-in relative z-10 flex flex-col">
          {activeViewId && <EmployeeDetails id={activeViewId} onClose={closeDrawers} />}
          {(activeEditId || isAdding) && (
            <EmployeeForm employeeId={activeEditId} onClose={closeDrawers} />
          )}
        </div>
      )}
    </div>
  );
};

export default EmployeeList;
