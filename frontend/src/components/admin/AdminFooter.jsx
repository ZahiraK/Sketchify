import React from "react";
import { useNavigate } from "react-router-dom";
import { ADMIN_BRAND } from "./adminTheme";

const AdminFooter = ({ brand = ADMIN_BRAND }) => {
  const navigate = useNavigate();

  const links = [
    { label: "Terms Service", to: "/terms" },
    { label: "Privacy policy", to: "/privacy" },
    { label: "Settings", to: "/admin/settings" },
  ];

  return (
    <footer className="bg-white border-t border-gray-100 font-poppins mt-auto">
      <div className="px-4 md:px-10 py-4 md:py-5 flex flex-col md:flex-row items-center justify-between gap-3">
        <p className="text-[11px] text-[#8895A6] font-medium">
          2026 Sketchify. All rights reserved.
        </p>
        <div className="flex gap-4 md:gap-6 text-[11px] text-[#8895A6] font-medium">
          {links.map(({ label, to }) => (
            <button
              key={label}
              type="button"
              onClick={() => navigate(to)}
              className="transition-colors hover:opacity-80"
              onMouseEnter={(e) => { e.currentTarget.style.color = brand; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = ""; }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default AdminFooter;
