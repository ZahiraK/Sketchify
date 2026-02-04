import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../features/authSlice';

const UserLanding = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/'); // Back to public landing
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center font-poppins p-6">
      <h1 className="text-3xl font-bold text-dark mb-2">👋 Welcome, {user?.username}!</h1>
      <p className="text-gray-500 mb-6">PLACEHOLDER: Teammate will design the User/Artist feed here.</p>
      <button onClick={handleLogout} className="text-red-500 font-bold hover:underline cursor-pointer">
        Log Out
      </button>
    </div>
  );
};

export default UserLanding;