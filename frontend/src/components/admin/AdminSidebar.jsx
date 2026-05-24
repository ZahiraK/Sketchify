import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Users, BookOpen, FileText, Settings } from 'lucide-react';

const MENU = [
  { name: 'Dashboard',    icon: <LayoutDashboard size={20} />, path: '/admin' },
  { name: 'Marketplace',  icon: <ShoppingBag size={20} />,    path: '/admin/marketplace' },
  { name: 'Users',        icon: <Users size={20} />,           path: '/admin/users' },
  { name: 'Sketchbooks',  icon: <BookOpen size={20} />,        path: '/admin/sketchbooks' },
  { name: 'Sales',        icon: <FileText size={20} />,        path: '/admin/reports' },
  { name: 'Settings',     icon: <Settings size={20} />,        path: '/admin/settings' },
];

const AdminSidebar = () => {
  const navigate  = useNavigate();
  const { pathname } = useLocation();

  const isActive = (path) =>
    path === '/admin' ? pathname === '/admin' : pathname.startsWith(path);

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-100 flex flex-col p-6 fixed left-0 top-0 z-30">
      <div className="mb-10 pl-2">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Sketchify</h1>
        <p className="text-xs text-gray-400 font-medium">Admin Studio</p>
      </div>

      <nav className="flex-1">
        <ul className="space-y-1.5">
          {MENU.map((item) => {
            const active = isActive(item.path);
            return (
              <li key={item.name}>
                <button
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                    active ? 'text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                  style={active ? { background: '#6366F1', boxShadow: '0 8px 20px rgba(99,102,241,0.25)' } : {}}
                >
                  <span className={active ? 'text-white' : 'text-gray-400 group-hover:text-gray-900'}>
                    {item.icon}
                  </span>
                  <span className="font-semibold text-sm">{item.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default AdminSidebar;
