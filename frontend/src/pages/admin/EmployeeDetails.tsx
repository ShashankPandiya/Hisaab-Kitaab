import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  DollarSign,
  ShieldAlert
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
  joiningDate: string;
  salary: number;
  address: string;
  profilePhoto: string | null;
  status: string;
}

interface EmployeeDetailsProps {
  id: string;
  onClose: () => void;
}

const EmployeeDetails: React.FC<EmployeeDetailsProps> = ({ id, onClose }) => {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchEmployeeDetails = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/employees/${id}`);
        if (response.data.success) {
          setEmployee(response.data.data);
        }
      } catch (err) {
        console.error('Failed to load employee details', err);
        setError(true);
        toast.error('Failed to load employee details');
      } finally {
        setLoading(false);
      }
    };

    fetchEmployeeDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full p-12">
        <div className="w-8 h-8 border-4 border-slate-100 border-t-brand-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="p-8 text-center">
        <ShieldAlert className="w-12 h-12 mx-auto text-red-500 mb-3" />
        <p className="font-semibold text-slate-800">Failed to load employee details</p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl font-semibold transition"
        >
          Close Drawer
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Drawer Header */}
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Employee Profile Info</h3>
          <p className="text-xs text-slate-500">Full dossier details of the staff member</p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Drawer Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Profile Card Summary */}
        <div className="flex flex-col items-center text-center p-6 bg-slate-50 rounded-2xl border border-slate-100">
          {employee.profilePhoto ? (
            <img
              src={employee.profilePhoto}
              alt={employee.fullName}
              className="w-24 h-24 rounded-3xl object-cover shadow-md border-4 border-white"
            />
          ) : (
            <div className="w-24 h-24 rounded-3xl bg-brand-500 flex items-center justify-center font-bold text-white text-3xl shadow-md border-4 border-white">
              {employee.fullName.charAt(0).toUpperCase()}
            </div>
          )}
          <h4 className="text-xl font-bold text-slate-800 mt-4">{employee.fullName}</h4>
          <p className="text-sm text-brand-600 font-semibold mt-1">{employee.designation}</p>
          <p className="text-xs text-slate-400 mt-0.5">{employee.department} Dept</p>
          
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mt-4 shadow-sm ${
              employee.status === 'Active'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                : 'bg-slate-100 text-slate-600 border border-slate-200'
            }`}
          >
            {employee.status}
          </span>
        </div>

        {/* Detailed Info Cards */}
        <div className="space-y-4">
          <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Employment Details</h5>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-400 block uppercase">Employee Code</span>
              <span className="text-sm font-bold text-slate-700 mt-1 block">{employee.employeeCode}</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-400 block uppercase">Date of Joining</span>
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700 mt-1">
                <Calendar className="w-4 h-4 text-brand-500" />
                <span>{new Date(employee.joiningDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block uppercase">Salary (Annualized)</span>
              <span className="text-sm font-bold text-slate-700 mt-1 block">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(employee.salary)}
              </span>
            </div>
            <DollarSign className="w-8 h-8 text-slate-300" />
          </div>
        </div>

        {/* Contact info card */}
        <div className="space-y-4">
          <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact Information</h5>

          <div className="space-y-3">
            <div className="flex gap-3 items-center">
              <div className="w-9 h-9 rounded-lg bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                <Mail className="w-4.5 h-4.5" />
              </div>
              <div className="overflow-hidden">
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Email Address</span>
                <a href={`mailto:${employee.email}`} className="text-xs font-bold text-slate-700 hover:text-brand-500 truncate block">
                  {employee.email}
                </a>
              </div>
            </div>

            <div className="flex gap-3 items-center">
              <div className="w-9 h-9 rounded-lg bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                <Phone className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Phone Number</span>
                <span className="text-xs font-bold text-slate-700 block">{employee.phone || 'N/A'}</span>
              </div>
            </div>

            <div className="flex gap-3 items-start">
              <div className="w-9 h-9 rounded-lg bg-brand-50 flex items-center justify-center text-brand-600 shrink-0 mt-0.5">
                <MapPin className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Home Address</span>
                <span className="text-xs font-bold text-slate-700 block mt-0.5 leading-relaxed">
                  {employee.address || 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetails;
