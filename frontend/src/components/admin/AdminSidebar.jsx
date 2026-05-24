import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, Users, BookOpen, FileText, Settings, 
  CreditCard, Cpu, MessageSquare, ShieldCheck, DollarSign, UserCircle, LogOut, X 
} from 'lucide-react';

const MENU_GROUPS = [
  {
    title: 'Overview',
    items: [
      { name: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/admin' },
    ]
  },
  {
    title: 'Marketplace',
    items: [
      { name: 'Listings', icon: <ShoppingBag size={18} />, path: '/admin/marketplace' },
      { name: 'Sales', icon: <FileText size={18} />, path: '/admin/sales', badge: 'new' },
      { name: 'Fees', icon: <DollarSign size={18} />, path: '/admin/marketplace-fees' },
      { name: 'Payouts', icon: <CreditCard size={18} />, path: '/admin/payouts' },
    ]
  },
  {
    title: 'Content',
    items: [
      { name: 'Sketchbooks', icon: <BookOpen size={18} />, path: '/admin/sketchbooks' },
      { name: 'AI Queue', icon: <Cpu size={18} />, path: '/admin/ai-queue', badge: '!' },
      { name: 'Comments', icon: <MessageSquare size={18} />, path: '/admin/comments' },
    ]
  },
  {
    title: 'People',
    items: [
      { name: 'Users', icon: <Users size={18} />, path: '/admin/users' },
      { name: 'Verify Artists', icon: <ShieldCheck size={18} />, path: '/admin/verify-artists' },
    ]
  },
  {
    title: 'System',
    items: [
      { name: 'Settings', icon: <Settings size={18} />, path: '/admin/settings' },
      { name: 'Profile', icon: <UserCircle size={18} />, path: '/admin/profile' },
    ]
  }
];

const AdminSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isActive = (path) =>
    path === '/admin' ? pathname === '/admin' : pathname === path;

  const P = '#6f63ff'; // Updated to match User Dashboard

  const handleNav = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Overlay - mobile only */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <div className={`
        fixed left-0 top-0 h-screen bg-white border-r border-gray-100 flex flex-col z-50 overflow-y-auto
        transition-transform duration-300 ease-in-out
        w-64 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 mb-2 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Sketchify</h1>
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest mt-0.5">Admin Studio</p>
          </div>
          <button onClick={onClose} className="md:hidden p-2 rounded-xl hover:bg-gray-50 text-gray-400">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 pb-8">
          {MENU_GROUPS.map((group) => (
            <div key={group.title} className="mb-6">
              <h3 className="px-4 mb-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                {group.title}
              </h3>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <li key={item.name}>
                      <button
                        onClick={() => handleNav(item.path)}
                        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-200 group ${
                          active ? 'text-white shadow-md' : 'text-gray-500 hover:bg-indigo-50/50 hover:text-indigo-600'
                        }`}
                        style={active ? { background: P } : {}}
                      >
                        <div className="flex items-center gap-3">
                          <span className={active ? 'text-white' : 'text-gray-400 group-hover:text-indigo-600'}>
                            {item.icon}
                          </span>
                          <span className="font-semibold text-sm">{item.name}</span>
                        </div>
                        {item.badge && !active && (
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md uppercase whitespace-nowrap flex-shrink-0 ${
                            item.badge === '!' ? 'bg-red-50 text-red-500' : 'bg-indigo-50 text-indigo-600'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </>
  );
};

export default AdminSidebar;
