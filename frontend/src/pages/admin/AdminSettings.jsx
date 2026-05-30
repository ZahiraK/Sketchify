import React, { useState, useEffect, useCallback } from 'react';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import {
  Bell, Shield, Globe, Trash2,
  Save, AlertTriangle, Lock,
  DollarSign, Users, Mail, Eye, EyeOff, Check,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../api/axios';
import { useAdminT } from '../../utils/adminI18n';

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

const Card = ({ icon, iconColor, title, children }) => (
  <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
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

const Row = ({ label, desc, children }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 gap-4">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-gray-800">{label}</p>
      {desc && <p className="text-xs text-gray-400 mt-0.5 leading-tight">{desc}</p>}
    </div>
    <div className="flex-shrink-0">{children}</div>
  </div>
);

const AdminSettings = () => {
  const { ta } = useAdminT();
  const [emailForm, setEmailForm] = useState({ newEmail: '', password: '', showPw: false, open: false, saving: false });

  const handleChangeEmail = async () => {
    if (!emailForm.newEmail || !emailForm.password) return toast.error(ta('settings.toast.fillBothFields'));
    setEmailForm((p) => ({ ...p, saving: true }));
    try {
      await axiosInstance.patch('/admin/change-email', { email: emailForm.newEmail, password: emailForm.password });
      toast.success(ta('settings.toast.emailUpdated'));
      setEmailForm({ newEmail: '', password: '', showPw: false, open: false, saving: false });
    } catch (e) {
      toast.error(e?.response?.data?.message || ta('settings.toast.emailUpdateFailed'));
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
    } catch { toast.error(ta('settings.toast.loadFailed')); }
    finally { setLoading(false); }
  }, [ta]);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const set = (key) => (val) => setCfg((p) => ({ ...p, [key]: val }));

  const handleSave = async () => {
    try {
      const payload = {};
      Object.keys(cfg).forEach(k => {
        const v = cfg[k];
        payload[k] = typeof v === 'boolean' ? (v ? '1' : '0') : v;
      });
      await axiosInstance.patch('/admin/settings', { settings: payload });
      toast.success(ta('settings.toast.saved'));
    } catch { toast.error(ta('settings.toast.saveFailed')); }
  };

  if (loading) return <div className="p-20 text-center text-gray-400">{ta('settings.loading')}</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">{ta('settings.title')}</h2>
          <p className="text-[#8895A6] text-[12px] md:text-[13px] font-medium">{ta('settings.subtitle')}</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl text-sm font-bold transition-all active:scale-95"
          style={{ background: P, boxShadow: '0 4px 14px rgba(111,99,255,0.35)' }}
        >
          <Save size={15} /> {ta('settings.saveAll')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <Card icon={<Globe size={18} />} iconColor={P} title={ta('settings.sections.general')}>
          <Row label={ta('settings.general.platformName')} desc={ta('settings.general.platformNameDesc')}>
            <input
              value={cfg.site_name}
              onChange={(e) => set('site_name')(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </Row>
          <Row label={ta('settings.general.maintenanceMode')} desc={ta('settings.general.maintenanceModeDesc')}>
            <Toggle value={cfg.maintenance_mode} onChange={set('maintenance_mode')} />
          </Row>
          <Row label={ta('settings.general.allowRegistrations')} desc={ta('settings.general.allowRegistrationsDesc')}>
            <Toggle value={cfg.allow_registrations} onChange={set('allow_registrations')} />
          </Row>
        </Card>

        <Card icon={<Bell size={18} />} iconColor="#F59E0B" title={ta('settings.sections.notifications')}>
          <Row label={ta('settings.notifications.emailNotifications')} desc={ta('settings.notifications.emailNotificationsDesc')}>
            <Toggle value={cfg.email_notifications} onChange={set('email_notifications')} />
          </Row>
          <Row label={ta('settings.notifications.newListingAlert')} desc={ta('settings.notifications.newListingAlertDesc')}>
            <Toggle value={cfg.new_listing_alert} onChange={set('new_listing_alert')} />
          </Row>
          <Row label={ta('settings.notifications.newUserAlert')} desc={ta('settings.notifications.newUserAlertDesc')}>
            <Toggle value={cfg.new_user_alert} onChange={set('new_user_alert')} />
          </Row>
          <Row label={ta('settings.notifications.reportAlert')} desc={ta('settings.notifications.reportAlertDesc')}>
            <Toggle value={cfg.report_alert} onChange={set('report_alert')} />
          </Row>
        </Card>

        <Card icon={<Shield size={18} />} iconColor="#10B981" title={ta('settings.sections.security')}>
          <Row label={ta('settings.security.adminPassword')} desc={ta('settings.security.adminPasswordDesc')}>
            <button
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
              onClick={() => toast(ta('settings.security.passwordComingSoon'))}
            >
              <Lock size={12} /> {ta('common.change')}
            </button>
          </Row>

          <div className="py-3 border-b border-gray-50 last:border-0">
            <div className="flex items-center justify-between gap-4 mb-0">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800">{ta('settings.security.adminEmail')}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-tight">{ta('settings.security.adminEmailDesc')}</p>
              </div>
              <button
                className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition flex-shrink-0"
                onClick={() => setEmailForm((p) => ({ ...p, open: !p.open }))}
              >
                <Mail size={12} /> {emailForm.open ? ta('common.cancel') : ta('common.change')}
              </button>
            </div>

            {emailForm.open && (
              <div className="mt-3 space-y-2">
                <input
                  type="email"
                  placeholder={ta('settings.security.newEmailPlaceholder')}
                  value={emailForm.newEmail}
                  onChange={(e) => setEmailForm((p) => ({ ...p, newEmail: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
                />
                <div className="relative">
                  <input
                    type={emailForm.showPw ? 'text' : 'password'}
                    placeholder={ta('settings.security.currentPasswordPlaceholder')}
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
                  <Check size={13} /> {emailForm.saving ? ta('common.saving') : ta('settings.security.confirmEmailChange')}
                </button>
              </div>
            )}
          </div>
        </Card>

        <Card icon={<DollarSign size={18} />} iconColor="#8B5CF6" title={ta('settings.sections.marketplace')}>
          <Row label={ta('settings.marketplace.proCommission')} desc={ta('settings.marketplace.proCommissionDesc')}>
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
          <Row label={ta('settings.marketplace.freeCommission')} desc={ta('settings.marketplace.freeCommissionDesc')}>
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
          <Row label={ta('settings.marketplace.autoApproveListings')} desc={ta('settings.marketplace.autoApproveListingsDesc')}>
            <Toggle value={cfg.auto_approve_listings} onChange={set('auto_approve_listings')} />
          </Row>
          <Row label={ta('settings.marketplace.manageFeeTiers')}>
            <a
              href="/admin/marketplace-fees"
              className="text-xs font-bold px-3 py-1.5 rounded-lg text-white transition"
              style={{ background: P }}
            >
              {ta('settings.marketplace.openFeesPage')}
            </a>
          </Row>
        </Card>

        <Card icon={<AlertTriangle size={18} />} iconColor="#EF4444" title={ta('settings.sections.dangerZone')}>
          <p className="text-xs text-gray-400 mb-4 leading-relaxed">
            {ta('settings.dangerZone.warning')}
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={async () => {
                try {
                  const r = await axiosInstance.post('/admin/danger/clear-pending');
                  toast.success(r.data.message);
                } catch { toast.error(ta('common.actionFailed')); }
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-gray-500 border-2 border-gray-100 hover:bg-gray-50 transition"
            >
              <Trash2 size={14} /> {ta('settings.dangerZone.autoPublishInfo')}
            </button>
            <button
              onClick={async () => {
                if (!window.confirm(ta('settings.dangerZone.resetSessionsConfirm'))) return;
                try {
                  await axiosInstance.post('/admin/danger/reset-sessions');
                  toast.success(ta('settings.dangerZone.sessionsReset'));
                } catch { toast.error(ta('common.actionFailed')); }
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-red-500 border-2 border-red-100 hover:bg-red-50 transition"
            >
              <Users size={14} /> {ta('settings.dangerZone.resetSessions')}
            </button>
          </div>
        </Card>

      </div>
    </div>
  );
};

export default AdminSettings;
