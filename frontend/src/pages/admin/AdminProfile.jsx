import React, { useState, useEffect, useMemo } from 'react';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import AdminAvatar from '../../components/admin/AdminAvatar';
import axiosInstance from '../../api/axios';
import { logout, updateUser } from '../../features/authSlice';
import {
  Shield, Users, BookOpen, TrendingUp, Activity,
  Mail, MapPin, Calendar, Phone, X, Eye, EyeOff,
  Lock, LogOut, CheckCircle, Edit3,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAdminT } from '../../utils/adminI18n';

const SH = '0 8px 20px rgba(99,102,241,0.22)';

const AdminProfile = () => {
  const { ta } = useAdminT();
  const { user }  = useSelector((state) => state.auth);
  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  const [stats, setStats]   = useState(null);
  const [modal, setModal]   = useState(null);

  const [editForm, setEditForm] = useState({ display_name: '', username: '', bio: '', location: '' });
  const [editSaving, setEditSaving] = useState(false);

  const [pwForm, setPwForm]   = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw]   = useState({ current: false, next: false, confirm: false });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    axiosInstance.get('/admin/profile-stats').then((r) => setStats(r.data)).catch(() => {});
  }, []);

  const openEdit = () => {
    setEditForm({
      display_name: user?.display_name || '',
      username:     user?.username     || '',
      bio:          user?.bio          || '',
      location:     user?.location     || '',
    });
    setModal('edit');
  };

  const handleEditSave = async () => {
    if (!editForm.display_name.trim()) { toast.error(ta('profile.toast.displayNameRequired')); return; }
    if (!editForm.username.trim())     { toast.error(ta('profile.toast.usernameRequired')); return; }
    setEditSaving(true);
    try {
      const res = await axiosInstance.put('/artist/settings/profile', editForm);
      dispatch(updateUser(res.data.user ?? editForm));
      toast.success(ta('profile.toast.profileUpdated'));
      setModal(null);
    } catch (e) {
      toast.error(e.response?.data?.message || ta('profile.toast.profileUpdateFailed'));
    } finally { setEditSaving(false); }
  };

  const handlePasswordChange = async () => {
    if (pwForm.next !== pwForm.confirm) { toast.error(ta('profile.toast.passwordsMismatch')); return; }
    if (pwForm.next.length < 8)        { toast.error(ta('profile.toast.passwordMinLength')); return; }
    setPwSaving(true);
    try {
      await axiosInstance.put('/artist/settings/password', {
        current_password:      pwForm.current,
        password:              pwForm.next,
        password_confirmation: pwForm.confirm,
      });
      toast.success(ta('profile.toast.passwordChanged'));
      setModal(null);
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (e) {
      toast.error(e.response?.data?.message || ta('profile.toast.passwordIncorrect'));
    } finally { setPwSaving(false); }
  };

  const handleLogoutAll = async () => {
    try {
      await axiosInstance.post('/logout');
      dispatch(logout());
      navigate('/auth');
    } catch { toast.error(ta('profile.toast.logoutFailed')); }
  };

  const statCards = useMemo(() => [
    { icon: <Users size={22} />,       label: ta('profile.stats.usersManaged'),        value: stats?.users_managed,        color: P },
    { icon: <BookOpen size={22} />,    label: ta('profile.stats.approvedSketchbooks'), value: stats?.approved_sketchbooks, color: '#8B5CF6' },
    { icon: <CheckCircle size={22} />, label: ta('profile.stats.totalPurchases'),      value: stats?.purchases_total,      color: '#10B981' },
    { icon: <TrendingUp size={22} />,  label: ta('profile.stats.revenueGenerated'),    value: stats?.revenue_generated,    color: '#F59E0B' },
    { icon: <Activity size={22} />,    label: ta('profile.stats.actionsThisWeek'),    value: stats?.actions_this_week,    color: '#EF4444' },
  ], [stats, ta]);

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    : ta('profile.defaults.joinedYear');

  const pwFields = useMemo(() => [
    { key: 'current', label: ta('profile.fields.currentPassword') },
    { key: 'next',    label: ta('profile.fields.newPassword') },
    { key: 'confirm', label: ta('profile.fields.confirmPassword') },
  ], [ta]);

  return (
    <div className="">

      {modal === 'edit' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                <Edit3 size={18} style={{ color: P }} /> {ta('profile.modals.editTitle')}
              </h3>
              <button onClick={() => setModal(null)} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <Field label={ta('profile.fields.displayName')} required>
                <input
                  type="text"
                  value={editForm.display_name}
                  onChange={(e) => setEditForm((f) => ({ ...f, display_name: e.target.value }))}
                  placeholder={ta('profile.placeholders.displayName')}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
                />
              </Field>
              <Field label={ta('profile.fields.username')} required>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">@</span>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => setEditForm((f) => ({ ...f, username: e.target.value }))}
                    placeholder={ta('profile.placeholders.username')}
                    className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
                  />
                </div>
              </Field>
              <Field label={ta('profile.fields.location')}>
                <input
                  type="text"
                  value={editForm.location}
                  onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder={ta('profile.placeholders.location')}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
                />
              </Field>
              <Field label={ta('profile.fields.bio')}>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                  placeholder={ta('profile.placeholders.bio')}
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 resize-none"
                />
              </Field>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(null)}
                className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                {ta('common.cancel')}
              </button>
              <button disabled={editSaving} onClick={handleEditSave}
                className="flex-1 py-3 text-white rounded-xl text-sm font-bold disabled:opacity-60 transition-all"
                style={{ background: P, boxShadow: SH }}>
                {editSaving ? ta('common.saving') : ta('profile.modals.saveChanges')}
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === 'password' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                <Lock size={18} style={{ color: P }} /> {ta('profile.modals.passwordTitle')}
              </h3>
              <button onClick={() => setModal(null)} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              {pwFields.map(({ key, label }) => (
                <Field key={key} label={label} required>
                  <div className="relative">
                    <input
                      type={showPw[key] ? 'text' : 'password'}
                      value={pwForm[key]}
                      onChange={(e) => setPwForm((p) => ({ ...p, [key]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
                    />
                    <button onClick={() => setShowPw((p) => ({ ...p, [key]: !p[key] }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPw[key] ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </Field>
              ))}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(null)}
                className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                {ta('common.cancel')}
              </button>
              <button disabled={pwSaving} onClick={handlePasswordChange}
                className="flex-1 py-3 text-white rounded-xl text-sm font-bold disabled:opacity-60 transition-all"
                style={{ background: P, boxShadow: SH }}>
                {pwSaving ? ta('common.saving') : ta('profile.modals.updatePassword')}
              </button>
            </div>
          </div>
        </div>
      )}

        <div className="mb-8">
          <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">{ta('profile.title')}</h2>
          <p className="text-gray-400 text-sm">{ta('profile.subtitle')}</p>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="h-28 w-full" style={{ background: 'linear-gradient(135deg, #A1A3FE 0%, #6366F1 100%)' }} />
            <div className="px-8 pb-8">
              <div className="flex items-end justify-between -mt-12 mb-6">
                <div className="relative">
                  <AdminAvatar
                    src={user?.avatar_url}
                    name={user?.display_name || user?.username}
                    size={96}
                    radius="rounded-2xl"
                    className="border-4 border-white shadow-lg"
                  />
                  <span className="absolute -bottom-2 -right-2 w-7 h-7 rounded-xl flex items-center justify-center text-white shadow-md" style={{ background: P }}>
                    <Shield size={13} />
                  </span>
                </div>
                <button
                  onClick={openEdit}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 hover:border-indigo-300 hover:text-[#6366F1] transition-all">
                  <Edit3 size={14} /> {ta('profile.editProfile')}
                </button>
              </div>

              <h3 className="text-[20px] md:text-[24px] font-bold text-[#0F172A] mb-1">
                {user?.display_name || user?.username}
              </h3>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black text-white mb-5" style={{ background: P }}>
                <Shield size={11} /> {ta('profile.superAdmin')}
              </span>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <InfoCard icon={<Mail size={15} />} label={ta('profile.fields.email')} value={user?.email} />
                <InfoCard icon={<Phone size={15} />} label={ta('profile.fields.phone')} value={user?.phone || ta('common.emptyDash')} />
                <InfoCard icon={<MapPin size={15} />} label={ta('profile.fields.location')} value={user?.location || ta('profile.defaults.location')} />
                <InfoCard icon={<Calendar size={15} />} label={ta('profile.fields.joined')} value={ta('common.since', { date: joinedDate })} />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-[15px] md:text-[17px] font-bold text-[#0F172A] mb-4">{ta('profile.sections.adminStatistics')}</h3>
            <div className="grid grid-cols-5 gap-4">
              {statCards.map((c) => (
                <div key={c.label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-lg transition-shadow">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white mb-4"
                    style={{ background: c.color, boxShadow: `0 6px 16px ${c.color}33` }}>
                    {c.icon}
                  </div>
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">{c.label}</p>
                  <p className="text-2xl font-black text-gray-900">{c.value ?? ta('common.emptyDash')}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[15px] md:text-[17px] font-bold text-[#0F172A] mb-4">{ta('profile.sections.accountSecurity')}</h3>
            <div className="grid grid-cols-2 gap-5">

              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
                    style={{ background: P, boxShadow: `0 6px 16px ${P}33` }}>
                    <Lock size={20} />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-gray-900">{ta('profile.security.password')}</h4>
                    <p className="text-xs text-gray-400">{ta('profile.security.passwordHint')}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 mb-4">
                  <span className="text-sm text-gray-500 font-medium">{ta('profile.security.status')}</span>
                  <span className="text-sm font-bold text-emerald-600">{ta('profile.security.protected')}</span>
                </div>
                <button onClick={() => setModal('password')}
                  className="w-full py-2.5 text-white rounded-xl text-sm font-bold transition-all active:scale-95"
                  style={{ background: P, boxShadow: SH }}>
                  {ta('profile.security.changePassword')}
                </button>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white bg-red-500"
                    style={{ boxShadow: '0 6px 16px #EF444433' }}>
                    <LogOut size={20} />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-gray-900">{ta('profile.security.logoutAllDevices')}</h4>
                    <p className="text-xs text-gray-400">{ta('profile.security.logoutAllHint')}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-red-50 rounded-xl px-4 py-3 mb-4">
                  <span className="text-sm text-red-400 font-medium">{ta('profile.security.yourSession')}</span>
                  <span className="text-sm font-bold text-red-600">{ta('profile.security.activeNow')}</span>
                </div>
                <button onClick={handleLogoutAll}
                  className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600 transition-colors active:scale-95">
                  <LogOut size={14} className="inline mr-2" />{ta('profile.security.logoutAllDevices')}
                </button>
              </div>

            </div>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, required, children }) => (
  <div>
    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">
      {label}{required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
    {children}
  </div>
);

const InfoCard = ({ icon, label, value }) => (
  <div className="bg-gray-50 rounded-2xl px-4 py-3 flex items-center gap-3">
    <span className="text-gray-400 flex-shrink-0">{icon}</span>
    <div className="min-w-0">
      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{label}</p>
      <p className="text-sm font-semibold text-gray-800 truncate">{value || '—'}</p>
    </div>
  </div>
);

export default AdminProfile;
