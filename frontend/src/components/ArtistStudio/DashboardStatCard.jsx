import React from "react";

const DashboardStatCard = ({ icon, label, value, change, positive, brand = "#6366F1" }) => {
  const isPositive = positive ?? (parseFloat(change) >= 0);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3 shadow-sm">
      <div className="flex items-start justify-between">
        {/* Icon uses brand color */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{
            backgroundColor: brand,
            boxShadow: `0 4px 14px ${brand}40`,
          }}
        >
          {icon}
        </div>

        {/* Change badge */}
        {change && (
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              isPositive ? "text-green-600 bg-green-50" : "text-red-500 bg-red-50"
            }`}
          >
            {isPositive && !change.startsWith("-") ? "+" : ""}{change}
          </span>
        )}
      </div>

      <div>
        <p className="text-[#8895A6] text-[12px] font-medium mb-1">{label}</p>
        <p className="text-[#0F172A] text-[22px] font-bold tracking-tight">{value}</p>
      </div>
    </div>
  );
};

export default DashboardStatCard;