import React, { useState, useEffect } from 'react';
import { ADMIN_BRAND as P } from '../../components/admin/adminTheme';
import axiosInstance from '../../api/axios';
import { DollarSign, Percent, TrendingUp, ShoppingCart, Crown } from 'lucide-react';
import { useAdminT } from '../../utils/adminI18n';

const AdminMarketplaceFees = () => {
  const { ta } = useAdminT();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/admin/marketplace-fees')
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: P }} />
      </div>
    );
  }

  const monthly = data?.monthly ?? [];
  const maxRevenue = Math.max(...monthly.map((m) => m.revenue), 1);
  const summary = data?.summary ?? {};
  const proPct = summary.fee_pro_pct ?? 15;
  const freePct = summary.fee_free_pct ?? 20;

  const breakdownHeaders = [
    ta('marketplaceFees.breakdownTable.month'),
    ta('marketplaceFees.breakdownTable.revenue'),
    ta('marketplaceFees.breakdownTable.platform'),
    ta('marketplaceFees.breakdownTable.artists'),
    ta('marketplaceFees.breakdownTable.purchases'),
  ];

  return (
    <div className="">
      <div className="mb-8">
        <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">{ta('marketplaceFees.title')}</h2>
        <p className="text-gray-400 text-sm">
          {ta('marketplaceFees.subtitle', { proPct, freePct })}
        </p>
      </div>

        <div className="grid grid-cols-4 gap-5 mb-7">
          <SCard icon={<TrendingUp size={20} />} label={ta('marketplaceFees.summary.totalRevenue')} value={summary.total_revenue} color="#8B5CF6" />
          <SCard icon={<DollarSign size={20} />} label={ta('marketplaceFees.summary.platformEarned')} value={summary.platform_earned} color="#10B981" />
          <SCard icon={<ShoppingCart size={20} />} label={ta('marketplaceFees.summary.totalPurchases')} value={summary.total_sales} color="#F59E0B" />
          <SCard icon={<Percent size={20} />} label={ta('marketplaceFees.summary.artistPaidOut')} value={summary.artist_paid} color={P} />
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
            <h3 className="text-[15px] md:text-[17px] font-bold text-[#0F172A] mb-6">{ta('marketplaceFees.monthlyRevenue')}</h3>
            <div className="space-y-3">
              {monthly.map((m) => (
                <div key={m.month}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-gray-500">{m.month}</span>
                    <span className="text-xs font-black text-gray-900">{ta('common.currencyAmount', { amount: m.revenue.toLocaleString() })}</span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${(m.revenue / maxRevenue) * 100}%`, background: P }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
            <h3 className="text-[15px] md:text-[17px] font-bold text-[#0F172A] mb-6">{ta('marketplaceFees.revenueBreakdown')}</h3>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  {breakdownHeaders.map((h) => (
                    <th key={h} className="text-left text-[10px] font-black text-gray-400 uppercase tracking-wider pb-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthly.map((m) => (
                  <tr key={m.month} className="border-b border-gray-50">
                    <td className="py-2.5 text-xs font-bold text-gray-700">{m.month}</td>
                    <td className="py-2.5 text-xs font-semibold text-gray-900">{m.revenue.toLocaleString()}</td>
                    <td className="py-2.5 text-xs text-indigo-600 font-semibold">{m.platform.toLocaleString()}</td>
                    <td className="py-2.5 text-xs text-emerald-600 font-semibold">{m.artist.toLocaleString()}</td>
                    <td className="py-2.5 text-xs text-gray-500">{m.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-[14px] font-bold text-[#0F172A] mb-2">{ta('marketplaceFees.feeStructure.title')}</h3>
          <p className="text-xs text-gray-400 mb-4">
            {ta('marketplaceFees.feeStructure.description')}
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100">
              <div className="flex items-center gap-2 mb-2">
                <Crown size={16} className="text-amber-600" />
                <p className="text-sm font-bold text-gray-900">{ta('marketplaceFees.feeStructure.proTitle')}</p>
              </div>
              <p className="text-3xl font-black text-amber-600 mb-1">
                {ta('marketplaceFees.feeStructure.proSplit', { platform: proPct, artist: 100 - proPct })}
              </p>
              <p className="text-xs text-gray-500">{ta('marketplaceFees.feeStructure.proNote')}</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <Percent size={16} className="text-gray-500" />
                <p className="text-sm font-bold text-gray-900">{ta('marketplaceFees.feeStructure.freeTitle')}</p>
              </div>
              <p className="text-3xl font-black text-gray-800 mb-1">
                {ta('marketplaceFees.feeStructure.freeSplit', { platform: freePct, artist: 100 - freePct })}
              </p>
              <p className="text-xs text-gray-500">{ta('marketplaceFees.feeStructure.freeNote')}</p>
            </div>
          </div>
        </div>
    </div>
  );
};

const SCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div>
      <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
      <p className="text-lg font-black text-gray-900 leading-tight">{value ?? '—'}</p>
    </div>
  </div>
);

export default AdminMarketplaceFees;
