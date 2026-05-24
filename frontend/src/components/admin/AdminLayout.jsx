import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';

const AdminLayout = () => {
  const { user, token } = useSelector((state) => state.auth);
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  // Guard: Must be logged in AND be an admin
  if (!token) {
    return <Navigate to="/auth" replace />;
  }

  if (user && !user.is_admin) {
    return <Navigate to="/user" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FD] flex overflow-x-hidden">
      {/* Sidebar - fixed width on desktop, drawer on mobile */}
      <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isSidebarOpen ? 'blur-sm md:blur-none' : ''} md:ml-64`}>
        {/* Topbar */}
        <AdminTopbar onMenuClick={() => setIsSidebarOpen(true)} />

        {/* Page Content */}
        <main className="p-4 md:p-8 flex-1">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
