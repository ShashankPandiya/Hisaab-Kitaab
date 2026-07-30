import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Calendar,
  DollarSign,
  ShieldCheck,
  User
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

const Profile: React.FC = () => {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchMyProfile = async () => {
      try {
        const response = await api.get('/employees/my-profile');
        if (response.data.success) {
          setEmployee(response.data.data);
        }
      } catch (err) {
        console.error('Failed to load personal profile', err);
        setError(true);
        toast.error('Could not load profile dossier');
      } finally {
        setLoading(false);
      }
    };

    fetchMyProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-10 h-10 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 shadow-glass">
        <p className="text-red-500 font-semibold text-lg">Failed to Load Profile</p>
        <p className="text-slate-500 text-sm mt-1">
          No employee profile matched with your registered user account email.
        </p>
        <p className="text-xs text-slate-400 mt-2">
          Please contact System Admin to create a corresponding Employee record.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Personal Dossier</h1>
        <p className="text-slate-500 text-sm sm:text-base mt-1">Review your corporate profile information below.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card Summary */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-glass flex flex-col items-center text-center">
          {employee.profilePhoto ? (
            <img
              src={employee.profilePhoto}
              alt={employee.fullName}
              className="w-28 h-28 rounded-3xl object-cover shadow-md border-4 border-white"
            />
          ) : (
            <div className="w-28 h-28 rounded-3xl bg-brand-500 flex items-center justify-center font-bold text-white text-4xl shadow-md border-4 border-white">
              {employee.fullName.charAt(0).toUpperCase()}
            </div>
          )}
          
          <h3 className="text-xl font-bold text-slate-800 mt-5">{employee.fullName}</h3>
          <p className="text-sm text-brand-600 font-semibold mt-1">{employee.designation}</p>
          <p className="text-xs text-slate-400 mt-0.5">{employee.department} Department</p>

          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mt-5 shadow-sm ${
              employee.status === 'Active'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                : 'bg-slate-100 text-slate-600 border border-slate-200'
            }`}
          >
            {employee.status} Staff Member
          </span>
        </div>

        {/* Detailed Dossier Fields - occupies 2 cols */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-glass p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <ShieldCheck className="w-5.5 h-5.5 text-brand-500" />
            <h3 className="text-lg font-bold text-slate-800">Employment Dossier</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Employee ID Code */}
            <div className="flex gap-3 items-start">
              <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block uppercase">Employee Code</span>
                <span className="text-sm font-bold text-slate-700 block mt-0.5">{employee.employeeCode}</span>
              </div>
            </div>

            {/* Date of Joining */}
            <div className="flex gap-3 items-start">
              <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block uppercase">Date of Joining</span>
                <span className="text-sm font-bold text-slate-700 block mt-0.5">
                  {new Date(employee.joiningDate).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>

            {/* Department */}
            <div className="flex gap-3 items-start">
              <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block uppercase">Department</span>
                <span className="text-sm font-bold text-slate-700 block mt-0.5">{employee.department}</span>
              </div>
            </div>

            {/* Designation */}
            <div className="flex gap-3 items-start">
              <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block uppercase">Designation</span>
                <span className="text-sm font-bold text-slate-700 block mt-0.5">{employee.designation}</span>
              </div>
            </div>

            {/* Compensation */}
            <div className="flex gap-3 items-start">
              <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block uppercase">Compensation (Annualized)</span>
                <span className="text-sm font-bold text-slate-700 block mt-0.5">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(employee.salary)}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <h4 className="text-sm font-bold text-slate-800 mb-4">Contact Details</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Email */}
              <div className="flex gap-3 items-start">
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="overflow-hidden">
                  <span className="text-[11px] font-semibold text-slate-400 block uppercase">Corporate Email</span>
                  <a href={`mailto:${employee.email}`} className="text-sm font-bold text-slate-700 hover:text-brand-500 block mt-0.5 truncate">
                    {employee.email}
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex gap-3 items-start">
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block uppercase">Mobile Number</span>
                  <span className="text-sm font-bold text-slate-700 block mt-0.5">{employee.phone || 'N/A'}</span>
                </div>
              </div>

              {/* Address */}
              <div className="flex gap-3 items-start sm:col-span-2">
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block uppercase">Registered Address</span>
                  <span className="text-sm font-bold text-slate-700 block mt-0.5 leading-relaxed">
                    {employee.address || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
