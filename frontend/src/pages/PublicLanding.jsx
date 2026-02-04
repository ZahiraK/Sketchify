import React from 'react';
import { useNavigate } from 'react-router-dom';

const PublicLanding = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-secondary flex flex-col items-center justify-center font-poppins text-white p-6">
      <h1 className="text-5xl font-bold mb-4">Welcome to Sketchify</h1>
      <p className="mb-8 text-gray-200">The Ultimate Platform for Digital Artists.</p>
      
      <div className="flex gap-4">
        {/* Sends user to Auth with "login" view */}
        <button 
          onClick={() => navigate('/auth', { state: { view: 'login' } })} 
          className="bg-primary px-6 py-3 rounded-xl font-bold hover:bg-[#5558DD] transition-all shadow-lg cursor-pointer"
        >
          Log In
        </button>

        {/* Sends user to Auth with "register" view */}
        <button 
          onClick={() => navigate('/auth', { state: { view: 'register' } })} 
          className="bg-white text-dark px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all shadow-lg cursor-pointer"
        >
          Sign Up Free
        </button>
      </div>
    </div>
  );
};

export default PublicLanding;