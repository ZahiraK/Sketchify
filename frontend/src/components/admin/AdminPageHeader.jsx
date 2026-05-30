import React from "react";

const AdminPageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between mb-6 md:mb-8 gap-3">
    <div>
      <h2 className="text-[20px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-1 max-w-xl">
          {subtitle}
        </p>
      )}
    </div>
    {action && <div className="flex-shrink-0">{action}</div>}
  </div>
);

export default AdminPageHeader;
