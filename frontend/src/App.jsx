import React from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { fetchUser } from "./features/authSlice";

// Pages
import PublicLanding from "./pages/PublicLanding";

// Footer Pages
import OurStory from "./pages/footerpages/OurStory";
import ContactUs from "./pages/footerpages/ContactUs";
import Careers from "./pages/footerpages/Careers";
import PressMedia from "./pages/footerpages/PressMedia";
import AffiliateProgram from "./pages/footerpages/AffiliateProgram";
import Sustainability from "./pages/footerpages/Sustainability";
import HelpCenter from "./pages/footerpages/HelpCenter";
import PrivacyPolicy from "./pages/footerpages/PrivacyPolicy";
import TermsOfService from "./pages/footerpages/TermsOfService";
import CookiePolicy from "./pages/footerpages/CookiePolicy";
import AccessibilityStatement from "./pages/footerpages/AccessibilityStatement";
import ShippingPolicy from "./pages/footerpages/ShippingPolicy";
import ShippingDeliveryPolicy from "./pages/footerpages/ShippingDeliveryPolicy";
import SizeGuide from "./pages/footerpages/SizeGuide";

// Auth Pages
import Login from "./pages/Login";
import UserLanding from "./pages/UserLanding/UserLanding";
import AdminDashboard from "./pages/AdminDashboard";
import ArtistOnboarding from "./pages/ArtistOnboarding/ArtistOnboarding";
import ArtistStudio from "./pages/ArtistStudio/ArtistStudio";
import PublicProfile from "./pages/Profile/PublicProfile";
import StorefrontSketchbook from "./pages/Viewer/StorefrontSketchbook";
import SketchbookViewer from "./pages/Viewer/SketchbookViewer";

import MarketplaceBrowse from "./pages/Marketplace/MarketplaceBrowse";
import SketchbookListingDetail from "./pages/Marketplace/SketchbookListingDetail";
import PurchaseSuccess from "./pages/Marketplace/PurchaseSuccess";
import MyPurchases from "./pages/Marketplace/MyPurchases";

import ResetPassword from "./pages/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";

// UserLanding Subpages

import MyLibrary from "./pages/UserLanding/MyLibrary";
import LibraryListView from "./pages/UserLanding/LibraryListView";
import SketchbookHistory from "./pages/UserLanding/SketchbookHistory";
import RecommendedArtists from "./pages/UserLanding/RecommendedArtists";
import Artists from "./pages/UserLanding/Artists";
import LiveSessionsPage from "./pages/UserLanding/LiveSessionsPage";
import Search from "./pages/UserLanding/Search";
import ChatPage from "./pages/UserLanding/ChatPage";
import ChatPanel from "./components/UserLanding/ChatPanel";
import Techniques from "./pages/UserLanding/Techniques";
import SketchbooksByTechnique from "./pages/UserLanding/SketchbooksByTechnique";

function App() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  useEffect(() => {
    if (token) {
      dispatch(fetchUser());
    }
  }, []);
  return (
    <div className="App">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#fff",
            color: "#1f2937",
            fontFamily: "Poppins, sans-serif",
            fontSize: "14px",
            padding: "16px",
            borderRadius: "12px",
            boxShadow: "0px 10px 30px rgba(0,0,0,0.08)",
            border: "1px solid #f3f4f6",
          },
          success: {
            iconTheme: { primary: "#6C63FF", secondary: "#fff" },
            style: { borderLeft: "4px solid #6C63FF" },
          },
          error: {
            iconTheme: { primary: "#EF4444", secondary: "#fff" },
            style: { borderLeft: "4px solid #EF4444" },
          },
        }}
      />
      
      <ChatPanel />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicLanding />} />

        <Route path="/our-story" element={<OurStory />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/press" element={<PressMedia />} />
        <Route path="/affiliate" element={<AffiliateProgram />} />
        <Route path="/sustainability" element={<Sustainability />} />
        <Route path="/help" element={<HelpCenter />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/cookies" element={<CookiePolicy />} />
        <Route path="/accessibility" element={<AccessibilityStatement />} />
        <Route path="/shipping" element={<ShippingPolicy />} />
        <Route path="/shipping-delivery" element={<ShippingDeliveryPolicy />} />
        <Route path="/size-guide" element={<SizeGuide />} />
        
        <Route path="/auth" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/profile/:username" element={<PublicProfile />} />
        <Route path="/profile/:username/sketchbook/:id" element={<StorefrontSketchbook />} />
        <Route path="/profile/:username/sketchbook/:id/read" element={<SketchbookViewer />} />

        {/* Public Marketplace Routes */}
        <Route path="/marketplace" element={<MarketplaceBrowse />} />
        <Route path="/marketplace/:username/:slug" element={<SketchbookListingDetail />} />

        {/* Connected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/user" element={<UserLanding />} />
          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/become-artist" element={<ArtistOnboarding />} />

          <Route path="/artist/*" element={<ArtistStudio />} />

          <Route path="/library" element={<MyLibrary />} />
          <Route path="/library/lists/:id" element={<LibraryListView />} />
          <Route path="/history" element={<SketchbookHistory />} />
          <Route path="/recommended-artists" element={<RecommendedArtists />} />
          <Route path="/artists" element={<Artists />} />
          <Route path="/live-sessions" element={<LiveSessionsPage />} />
          <Route path="/search" element={<Search />} />
          <Route path="/techniques" element={<Techniques />} />
          <Route path="/sketchbooks/technique" element={<SketchbooksByTechnique />} />
          
          <Route path="/marketplace/purchase/success" element={<PurchaseSuccess />} />
          <Route path="/marketplace/purchases" element={<MyPurchases />} />
          
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/chat/:id" element={<ChatPage />} />
        </Route>

        {/* Redirect to auth */}
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </div>
  );
}

export default App;
