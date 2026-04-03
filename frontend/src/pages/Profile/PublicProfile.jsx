import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import PublicProfileContent from "./PublicProfileContent";

// ── Standalone profile page — used when opening /profile/:username directly ───
const PublicProfile = () => (
  <div className="bg-[#F8FAFC] font-poppins flex flex-col" style={{ minHeight: "100vh", height: "100%" }}>
    <Header />
    <div className="flex-1 pt-24">
      {/* No backTo — standalone page has no parent shell to go back to */}
      <PublicProfileContent />
    </div>
    <Footer />
  </div>
);

export default PublicProfile;
