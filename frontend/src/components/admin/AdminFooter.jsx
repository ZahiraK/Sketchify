import React from "react";
import { useNavigate } from "react-router-dom";
import { ADMIN_BRAND } from "./adminTheme";
import { useAdminT } from "../../utils/adminI18n";

const AdminFooter = ({ brand = ADMIN_BRAND }) => {
  const navigate = useNavigate();
  const { ta } = useAdminT();

  const links = [
    { labelKey: "footer.terms", to: "/terms" },
    { labelKey: "footer.privacy", to: "/privacy" },
    { labelKey: "footer.settings", to: "/admin/settings" },
  ];

  return (
    <footer className="bg-white border-t border-gray-100 font-poppins mt-auto">
      <div className="px-4 md:px-10 py-4 md:py-5 flex flex-col md:flex-row items-center justify-between gap-3">
        <p className="text-[11px] text-[#8895A6] font-medium">
          {ta("footer.copyright")}
        </p>
        <div className="flex gap-4 md:gap-6 text-[11px] text-[#8895A6] font-medium">
          {links.map(({ labelKey, to }) => (
            <button
              key={labelKey}
              type="button"
              onClick={() => navigate(to)}
              className="transition-colors hover:opacity-80"
              onMouseEnter={(e) => { e.currentTarget.style.color = brand; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = ""; }}
            >
              {ta(labelKey)}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default AdminFooter;
