import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell, Shield, Globe, Trash2,
  Save, AlertTriangle, Lock,
  DollarSign, Users, Mail, Eye, EyeOff, Check,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const P = '#6f63ff';

/* ── Toggle ───────────────────────────────────────────────────────────────── */
const Toggle = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    className="relative inline-flex items-center w-12 h-6 rounded-full overflow-hidden flex-shrink-0 transition-colors duration-200 focus:outline-none"
    style={{ background: value ? P : '#D1D5DB' }}
  >
    <span
      className="absolute w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
      style={{ transform: value ? 'translateX(26px)' : 'translateX(2px)' }}
    />
  </button>
);

/* ── Section Card ─────────────────────────────────────────────────────────── */
const Card = ({ icon, iconColor, title, children }) => (
  <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
    <div className="flex items-center gap-3 mb-5">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0"
        style={{ background: iconColor, boxShadow: `0 6px 16px ${iconColor}33` }}
      >
        {icon}
      </div>
      <h3 className="text-base font-bold text-gray-900">{title}</h3>
    </div>
    {children}
  </div>
);

/* ── Row ──────────────────────────────────────────────────────────────────── */
const Row = ({ label, desc, children }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 gap-4">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-gray-800">{label}</p>
      {desc && <p className="text-xs text-gray-400 mt-0.5 leading-tight">{desc}</p>}
    </div>
    <div className="flex-shrink-0">{children}</div>
  </div>
);

/* ── Main ─────────────────────────────────────────────────────────────────── */
import axiosInstance from '../../api/axios';

const AdminSettings = () => {
  const [emailForm, setEmailForm] = useState({ newEmail: '', password: '', showPw: false, open: false, saving: false });

  const handleChangeEmail = async () => {
    if (!emailForm.newEmail || !emailForm.password) return toast.error('Fill in both fields.');
    setEmailForm((p) => ({ ...p, saving: true }));
    try {
      await axiosInstance.patch('/admin/change-email', { email: emailForm.newEmail, password: emailForm.password });
      toast.success('Email updated successfully!');
      setEmailForm({ newEmail: '', password: '', showPw: false, open: false, saving: false });
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to update email.');
      setEmailForm((p) => ({ ...p, saving: false }));
    }
  };

  const [cfg, setCfg] = useState({
    site_name: '',
    maintenance_mode: false,
    allow_registrations: true,
    email_notifications: true,
    new_listing_alert: true,
    new_user_alert: true,
    report_alert: true,
    auto_approve_listings: false,
    commission_pro: '15',
    commission_free: '20',
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const r = await axiosInstance.get('/admin/settings');
      const s = r.data.settings;
      setCfg({
        site_name: s.site_name ?? 'Sketchify',
        maintenance_mode: s.maintenance_mode === '1',
        allow_registrations: s.allow_registrations === '1',
        email_notifications: s.email_notifications === '1',
        new_listing_alert: s.new_listing_alert === '1',
        new_user_alert: s.new_user_alert === '1',
        report_alert: s.report_alert === '1',
        auto_approve_listings: s.auto_approve_listings === '1',
        commission_pro: s.commission_pro ?? '15',
        commission_free: s.commission_free ?? '20',
      });
    } catch { toast.error('Failed to load settings'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const set = (key) => (val) => setCfg((p) => ({ ...p, [key]: val }));

  const handleSave = async () => {
    try {
      // Convert booleans to 1/0 for backend
      const payload = {};
      Object.keys(cfg).forEach(k => {
        const v = cfg[k];
        payload[k] = typeof v === 'boolean' ? (v ? '1' : '0') : v;
      });
      await axiosInstance.patch('/admin/settings', { settings: payload });
      toast.success('Settings saved successfully!');
    } catch { toast.error('Failed to save settings'); }
  };

  if (loading) return <div className="p-20 text-center text-gray-400">Loading settings…</div>;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-1">Settings</h2>
          <p className="text-gray-400 text-sm font-medium">Manage platform configuration and preferences.</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl text-sm font-bold transition-all active:scale-95"
          style={{ background: P, boxShadow: '0 4px 14px rgba(111,99,255,0.35)' }}
        >
          <Save size={15} /> Save All Changes
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* General */}
        <Card icon={<Globe size={18} />} iconColor={P} title="General">
          <Row label="Platform Name" desc="Displayed across the site and emails.">
            <input
              value={cfg.site_name}
              onChange={(e) => set('site_name')(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-[#6f63ff]/30"
            />
          </Row>
          <Row label="Maintenance Mode" desc="Only admins can access the platform.">
            <Toggle value={cfg.maintenance_mode} onChange={set('maintenance_mode')} />
          </Row>
          <Row label="Allow Registrations" desc="Let new users sign up.">
            <Toggle value={cfg.allow_registrations} onChange={set('allow_registrations')} />
          </Row>
        </Card>

        {/* Notifications */}
        <Card icon={<Bell size={18} />} iconColor="#F59E0B" title="Notifications">
          <Row label="Email Notifications" desc="Send system emails to admins.">
            <Toggle value={cfg.email_notifications} onChange={set('email_notifications')} />
          </Row>
          <Row label="New Listing Alert" desc="Notify when a listing is submitted.">
            <Toggle value={cfg.new_listing_alert} onChange={set('new_listing_alert')} />
          </Row>
          <Row label="New User Alert" desc="Notify on every new registration.">
            <Toggle value={cfg.new_user_alert} onChange={set('new_user_alert')} />
          </Row>
          <Row label="Report Alert" desc="Notify when content is reported.">
            <Toggle value={cfg.report_alert} onChange={set('report_alert')} />
          </Row>
        </Card>

        {/* Security */}
        <Card icon={<Shield size={18} />} iconColor="#10B981" title="Security">
          <Row label="Admin Password" desc="Change the current admin password.">
            <button
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
              onClick={() => toast('Password change coming soon')}
            >
              <Lock size={12} /> Change
            </button>
          </Row>

          {/* Change Email */}
          <div className="py-3 border-b border-gray-50 last:border-0">
            <div className="flex items-center justify-between gap-4 mb-0">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800">Admin Email</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-tight">Update the admin account email address.</p>
              </div>
              <button
                className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition flex-shrink-0"
                onClick={() => setEmailForm((p) => ({ ...p, open: !p.open }))}
              >
                <Mail size={12} /> {emailForm.open ? 'Cancel' : 'Change'}
              </button>
            </div>

            {emailForm.open && (
              <div className="mt-3 space-y-2">
                <input
                  type="email"
                  placeholder="New email address"
                  value={emailForm.newEmail}
                  onChange={(e) => setEmailForm((p) => ({ ...p, newEmail: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
                />
                <div className="relative">
                  <input
                    type={emailForm.showPw ? 'text' : 'password'}
                    placeholder="Current password (to confirm)"
                    value={emailForm.password}
                    onChange={(e) => setEmailForm((p) => ({ ...p, password: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  />
                  <button
                    type="button"
                    onClick={() => setEmailForm((p) => ({ ...p, showPw: !p.showPw }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {emailForm.showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                <button
                  onClick={handleChangeEmail}
                  disabled={emailForm.saving}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-white transition disabled:opacity-50"
                  style={{ background: '#10B981' }}
                >
                  <Check size={13} /> {emailForm.saving ? 'Saving…' : 'Confirm Email Change'}
                </button>
              </div>
            )}
          </div>
        </Card>

        {/* Marketplace */}
        <Card icon={<DollarSign size={18} />} iconColor="#8B5CF6" title="Marketplace">
          <Row label="Pro Artist Commission" desc="Fee deducted from each Pro sale.">
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                max="50"
                value={cfg.commission_pro}
                onChange={(e) => set('commission_pro')(e.target.value)}
                className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm w-16 text-center focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
              <span className="text-gray-400 text-sm">%</span>
            </div>
          </Row>
          <Row label="Free Artist Commission" desc="Fee deducted from each Free-tier sale.">
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                max="50"
                value={cfg.commission_free}
                onChange={(e) => set('commission_free')(e.target.value)}
                className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm w-16 text-center focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
              <span className="text-gray-400 text-sm">%</span>
            </div>
          </Row>
          <Row label="Manage Fee Tiers">
            <a
              href="/admin/marketplace-fees"
              className="text-xs font-bold px-3 py-1.5 rounded-lg text-white transition"
              style={{ background: P }}
            >
              Open Fees Page
            </a>
          </Row>
        </Card>

        <Card icon={<AlertTriangle size={18} />} iconColor="#EF4444" title="Danger Zone">
          <p className="text-xs text-gray-400 mb-4 leading-relaxed">
            These actions are irreversible. Proceed with caution.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={async () => {
                if (!window.confirm('Are you sure you want to REJECT ALL pending listings?')) return;
                try {
                  await axiosInstance.post('/admin/danger/clear-pending');
                  toast.success('All pending listings rejected.');
                } catch { toast.error('Action failed'); }
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-red-500 border-2 border-red-100 hover:bg-red-50 transition"
            >
              <Trash2 size={14} /> Clear All Pending Listings
            </button>
            <button
              onClick={async () => {
                if (!window.confirm('Are you sure you want to RESET ALL user sessions? Everyone will be logged out.')) return;
                try {
                  await axiosInstance.post('/admin/danger/reset-sessions');
                  toast.success('All sessions reset.');
                } catch { toast.error('Action failed'); }
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-red-500 border-2 border-red-100 hover:bg-red-50 transition"
            >
              <Users size={14} /> Reset All User Sessions
            </button>
          </div>
        </Card>

      </div>
    </div>
  );
};

export default AdminSettings;
