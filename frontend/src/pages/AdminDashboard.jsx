import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../features/authSlice';

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-dark flex flex-col items-center justify-center font-poppins text-white p-6">
      <h1 className="text-3xl font-bold text-red-400 mb-2">🛡️ Admin Dashboard</h1>
      <p className="text-gray-400 mb-6">PLACEHOLDER: System metrics and user controls go here.</p>
      <button onClick={handleLogout} className="bg-red-500 px-6 py-2 rounded-lg font-bold hover:bg-red-600 transition-colors cursor-pointer">
        Sign Out Admin
      </button>
    </div>
  );
};

export default AdminDashboard;