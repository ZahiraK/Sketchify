import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Import all pages
import PublicLanding from './pages/PublicLanding';
import Login from './pages/Login';
import UserLanding from './pages/UserLanding';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicLanding />} />
        <Route path="/auth" element={<Login />} />

        {/* Connected Routes (Placeholders) */}
        <Route path="/user" element={<UserLanding />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </div>
  );
}

export default App;