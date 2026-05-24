import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import axiosInstance from '../../api/axios';
import { DollarSign, Percent, TrendingUp, ShoppingCart, Crown } from 'lucide-react';

const P = '#6366F1';

const AdminMarketplaceFees = () => {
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
      <div className="min-h-screen bg-[#F8F9FD] flex">
        <AdminSidebar />
        <main className="flex-1 ml-64 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: P }} />
        </main>
      </div>
    );
  }

  const monthly = data?.monthly ?? [];
  const maxRevenue = Math.max(...monthly.map((m) => m.revenue), 1);
  const summary = data?.summary ?? {};
  const proPct = summary.fee_pro_pct ?? 15;
  const freePct = summary.fee_free_pct ?? 20;

  return (
    <div className="min-h-screen bg-[#F8F9FD] flex">
      <AdminSidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-1">Marketplace Fees</h2>
          <p className="text-gray-400 text-sm">
            Platform commission on download purchases — Pro artists {proPct}%, free artists {freePct}%.
          </p>
        </div>

        <div className="grid grid-cols-4 gap-5 mb-7">
          <SCard icon={<TrendingUp size={20} />} label="Total Revenue" value={summary.total_revenue} color="#8B5CF6" />
          <SCard icon={<DollarSign size={20} />} label="Platform Earned" value={summary.platform_earned} color="#10B981" />
          <SCard icon={<ShoppingCart size={20} />} label="Total Purchases" value={summary.total_sales} color="#F59E0B" />
          <SCard icon={<Percent size={20} />} label="Artist Paid Out" value={summary.artist_paid} color={P} />
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-3xl p-7 border border-gray-50 shadow-sm">
            <h3 className="text-lg font-extrabold text-gray-900 mb-6">Monthly Revenue (MAD)</h3>
            <div className="space-y-3">
              {monthly.map((m) => (
                <div key={m.month}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-gray-500">{m.month}</span>
                    <span className="text-xs font-black text-gray-900">{m.revenue.toLocaleString()} MAD</span>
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

          <div className="bg-white rounded-3xl p-7 border border-gray-50 shadow-sm">
            <h3 className="text-lg font-extrabold text-gray-900 mb-6">Revenue Breakdown</h3>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Month', 'Revenue', 'Platform', 'Artists', 'Purchases'].map((h) => (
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

        <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm">
          <h3 className="text-base font-extrabold text-gray-900 mb-2">Fee Structure</h3>
          <p className="text-xs text-gray-400 mb-4">
            Applied at purchase fulfillment via FulfillPurchase — buyers pay for download + license; reading online stays free.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100">
              <div className="flex items-center gap-2 mb-2">
                <Crown size={16} className="text-amber-600" />
                <p className="text-sm font-bold text-gray-900">Pro artists (premium)</p>
              </div>
              <p className="text-3xl font-black text-amber-600 mb-1">{proPct}% platform · {100 - proPct}% artist</p>
              <p className="text-xs text-gray-500">Lower fee for Sketchify Pro subscribers</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <Percent size={16} className="text-gray-500" />
                <p className="text-sm font-bold text-gray-900">Free plan artists</p>
              </div>
              <p className="text-3xl font-black text-gray-800 mb-1">{freePct}% platform · {100 - freePct}% artist</p>
              <p className="text-xs text-gray-500">Standard marketplace commission</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const SCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-50 shadow-sm flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: color, boxShadow: `0 6px 16px ${color}33` }}>{icon}</div>
    <div>
      <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
      <p className="text-lg font-black text-gray-900 leading-tight">{value ?? '—'}</p>
    </div>
  </div>
);

export default AdminMarketplaceFees;
