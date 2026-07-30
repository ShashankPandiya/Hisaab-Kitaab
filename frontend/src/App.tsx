import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/admin/Dashboard';
import EmployeeList from './pages/admin/EmployeeList';
import AdminAttendanceDashboard from './pages/admin/AttendanceDashboard';
import EmployeeAttendanceDetails from './pages/admin/EmployeeAttendanceDetails';
import Profile from './pages/employee/Profile';
import EmployeeAttendanceDashboard from './pages/employee/AttendanceDashboard';
import { Toaster } from 'react-hot-toast';

// Helper component to redirect root "/" to the correct page based on role
const RootRedirect: React.FC = () => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (user.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }
  
  return <Navigate to="/profile" replace />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes utilizing Layout wrapper */}
          <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            {/* Root redirect resolver */}
            <Route index element={<RootRedirect />} />
            
            {/* Admin Modules */}
            <Route path="admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><Dashboard /></ProtectedRoute>} />
            <Route path="admin/employees" element={<ProtectedRoute allowedRoles={['ADMIN']}><EmployeeList /></ProtectedRoute>} />
            <Route path="admin/attendance" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminAttendanceDashboard /></ProtectedRoute>} />
            <Route path="admin/attendance/:employeeId" element={<ProtectedRoute allowedRoles={['ADMIN']}><EmployeeAttendanceDetails /></ProtectedRoute>} />
            
            {/* Employee Modules */}
            <Route path="profile" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><Profile /></ProtectedRoute>} />
            <Route path="attendance" element={<ProtectedRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><EmployeeAttendanceDashboard /></ProtectedRoute>} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      {/* Toast Notification Container */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'text-xs font-semibold rounded-xl shadow-glass border border-slate-100 p-3 bg-white text-slate-800',
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#ffffff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
        }}
      />
    </AuthProvider>
  );
};

export default App;
