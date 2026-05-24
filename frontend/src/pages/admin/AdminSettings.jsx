import React, { useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Settings, Bell, Shield, Percent, Globe, X, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';

const P = '#6366F1';

const AdminSettings = () => {
  const [modal, setModal] = useState(null); // which modal is open
  const [cfg, setCfg] = useState({
    commission: '15',
    autoReview: false,
    notifEmail: 'admin@sketchify.com',
    mode: 'live',
  });

  const save = (key, value) => {
    setCfg((prev) => ({ ...prev, [key]: value }));
    toast.success('Setting saved');
    setModal(null);
  };

  const SECTIONS = [
    {
      key: 'commission',
      icon: <Percent size={20} />,
      title: 'Platform Commission',
      desc: 'Pro artists: 15% platform fee. Free artists: 20%. Set in FulfillPurchase at checkout.',
      field: 'Fee tiers',
      value: 'Pro 15% · Free 20%',
      color: P,
    },
    {
      key: 'autoReview',
      icon: <Shield size={20} />,
      title: 'Auto-Review',
      desc: 'Automatically approve sketchbooks that pass AI content checks.',
      field: 'Status',
      value: cfg.autoReview ? 'Enabled' : 'Disabled',
      color: '#10B981',
    },
    {
      key: 'notifEmail',
      icon: <Bell size={20} />,
      title: 'Admin Notifications',
      desc: 'Receive email alerts for new pending reviews and reports.',
      field: 'Email',
      value: cfg.notifEmail,
      color: '#F59E0B',
    },
    {
      key: 'mode',
      icon: <Globe size={20} />,
      title: 'Platform Mode',
      desc: 'Toggle maintenance mode to restrict access during updates.',
      field: 'Mode',
      value: cfg.mode === 'live' ? '🟢 Live' : '🔴 Maintenance',
      color: '#8B5CF6',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FD] flex">
      <AdminSidebar />

      {/* Modals */}
      {modal === 'commission' && (
        <ConfigModal title="Platform Commission" onClose={() => setModal(null)}>
          <CommissionForm value={cfg.commission} onSave={(v) => save('commission', v)} />
        </ConfigModal>
      )}
      {modal === 'autoReview' && (
        <ConfigModal title="Auto-Review" onClose={() => setModal(null)}>
          <ToggleForm label="Enable automatic approval for AI-verified sketchbooks" value={cfg.autoReview} onSave={(v) => save('autoReview', v)} />
        </ConfigModal>
      )}
      {modal === 'notifEmail' && (
        <ConfigModal title="Admin Notifications" onClose={() => setModal(null)}>
          <EmailForm value={cfg.notifEmail} onSave={(v) => save('notifEmail', v)} />
        </ConfigModal>
      )}
      {modal === 'mode' && (
        <ConfigModal title="Platform Mode" onClose={() => setModal(null)}>
          <ModeForm value={cfg.mode} onSave={(v) => save('mode', v)} />
        </ConfigModal>
      )}

      <main className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-1">Settings</h2>
          <p className="text-gray-400 text-sm">Configure platform-wide settings and admin preferences.</p>
        </div>

        <div className="grid grid-cols-2 gap-5">
          {SECTIONS.map((s) => (
            <div key={s.key} className="bg-white rounded-3xl p-7 border border-gray-50 shadow-sm">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0"
                  style={{ background: s.color, boxShadow: `0 6px 16px ${s.color}33` }}>
                  {s.icon}
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">{s.title}</h3>
                  <p className="text-xs text-gray-400 leading-tight">{s.desc}</p>
                </div>
              </div>
              <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 mb-4">
                <span className="text-sm text-gray-500 font-medium">{s.field}</span>
                <span className="text-sm font-bold text-gray-900">{s.value}</span>
              </div>
              <button
                onClick={() => s.key !== 'commission' && setModal(s.key)}
                disabled={s.key === 'commission'}
                className="w-full py-2.5 text-white rounded-xl text-sm font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: P, boxShadow: '0 4px 12px rgba(99,102,241,0.25)' }}>
                {s.key === 'commission' ? 'View on Fees page' : 'Configure'}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

// ── Modal wrapper ─────────────────────────────────────────────────────────────
const ConfigModal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-extrabold text-gray-900">{title}</h3>
        <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors"><X size={18} className="text-gray-500" /></button>
      </div>
      {children}
    </div>
  </div>
);

// ── Commission form ───────────────────────────────────────────────────────────
const CommissionForm = ({ value, onSave }) => {
  const [v, setV] = useState(value);
  return (
    <div>
      <p className="text-sm text-gray-400 mb-4">Platform commission is deducted from each completed sale. Artists receive the remaining percentage.</p>
      <label className="text-sm font-bold text-gray-700 block mb-2">Commission Rate (%)</label>
      <input type="number" min="0" max="50" value={v} onChange={(e) => setV(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 mb-2" />
      <p className="text-xs text-gray-400 mb-6">Artists receive {100 - Number(v)}% · Platform receives {v}%</p>
      <button onClick={() => onSave(v)} className="w-full py-3 text-white rounded-xl font-bold text-sm" style={{ background: P, boxShadow: '0 4px 12px rgba(99,102,241,0.25)' }}>
        Save Commission
      </button>
    </div>
  );
};

// ── Toggle form ───────────────────────────────────────────────────────────────
const ToggleForm = ({ label, value, onSave }) => {
  const [v, setV] = useState(value);
  return (
    <div>
      <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4 mb-6 cursor-pointer" onClick={() => setV(!v)}>
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <div className={`w-11 h-6 rounded-full transition-colors relative ${v ? '' : 'bg-gray-200'}`}
          style={v ? { background: P } : {}}>
          <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${v ? 'translate-x-5' : 'translate-x-0.5'}`}></div>
        </div>
      </div>
      <button onClick={() => onSave(v)} className="w-full py-3 text-white rounded-xl font-bold text-sm" style={{ background: P, boxShadow: '0 4px 12px rgba(99,102,241,0.25)' }}>
        <Check size={16} className="inline mr-2" />Save Setting
      </button>
    </div>
  );
};

// ── Email form ────────────────────────────────────────────────────────────────
const EmailForm = ({ value, onSave }) => {
  const [v, setV] = useState(value);
  return (
    <div>
      <p className="text-sm text-gray-400 mb-4">Email address to receive admin alerts about pending reviews, reports, and platform activity.</p>
      <label className="text-sm font-bold text-gray-700 block mb-2">Notification Email</label>
      <input type="email" value={v} onChange={(e) => setV(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 mb-6" />
      <button onClick={() => onSave(v)} className="w-full py-3 text-white rounded-xl font-bold text-sm" style={{ background: P, boxShadow: '0 4px 12px rgba(99,102,241,0.25)' }}>
        Save Email
      </button>
    </div>
  );
};

// ── Mode form ─────────────────────────────────────────────────────────────────
const ModeForm = ({ value, onSave }) => {
  const [v, setV] = useState(value);
  return (
    <div>
      <p className="text-sm text-gray-400 mb-5">In maintenance mode, only admins can access the platform. Regular users will see a maintenance page.</p>
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[['live', '🟢', 'Live', 'Platform is fully accessible to all users.'], ['maintenance', '🔴', 'Maintenance', 'Only admins can access the platform.']].map(([key, emoji, label, desc]) => (
          <button key={key} onClick={() => setV(key)}
            className={`p-4 rounded-xl border-2 text-left transition-all ${v === key ? 'border-[#6366F1] bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}>
            <p className="text-lg mb-1">{emoji}</p>
            <p className="text-sm font-bold text-gray-900">{label}</p>
            <p className="text-xs text-gray-400">{desc}</p>
          </button>
        ))}
      </div>
      <button onClick={() => onSave(v)} className="w-full py-3 text-white rounded-xl font-bold text-sm" style={{ background: P, boxShadow: '0 4px 12px rgba(99,102,241,0.25)' }}>
        Apply Mode
      </button>
    </div>
  );
};

export default AdminSettings;
