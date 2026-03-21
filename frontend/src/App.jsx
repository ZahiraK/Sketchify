import React from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { fetchUser } from "./features/authSlice";

// Import all pages
import PublicLanding from "./pages/PublicLanding";
import Login from "./pages/Login";
import UserLanding from "./pages/UserLanding";
import AdminDashboard from "./pages/AdminDashboard";
import ArtistOnboarding from "./pages/ArtistOnboarding/ArtistOnboarding";
import ArtistStudio from "./pages/ArtistStudio/ArtistStudio";
import PublicProfile from "./pages/Profile/PublicProfile";

import ResetPassword from "./pages/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";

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
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicLanding />} />
        <Route path="/auth" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/profile/:username" element={<PublicProfile />} />

        {/* Connected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/user" element={<UserLanding />} />
          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/become-artist" element={<ArtistOnboarding />} />

          <Route path="/artist/*" element={<ArtistStudio />} />
        </Route>

        {/* Redirect to auth */}
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </div>
  );
}

export default App;
