import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { resetPassword } from "../features/authSlice";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email");
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      return toast.error("Password must be at least 6 characters.");
    }
    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match!");
    }

    // Send the token, email, and new password to Laravel
    dispatch(resetPassword({ email, token, password: newPassword }))
      .unwrap()
      .then(() => {
        toast.success("Password successfully reset! You can now log in.");
        navigate("/auth", { state: { view: "login" } }); // Send them back to login
      })
      .catch((err) => {
        toast.error(err?.general || "Failed to reset password. Link may be expired.");
      });
  };

  // If the user somehow gets here without a token in the URL
  if (!email || !token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-secondary text-white font-poppins">
        <h2 className="text-2xl font-bold mb-4">Invalid Reset Link</h2>
        <p className="mb-6">This link is missing required information.</p>
        <button onClick={() => navigate("/auth")} className="bg-primary px-6 py-3 rounded-xl font-bold hover:bg-[#5558DD] transition-all">
          Go Back to Login
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center font-poppins p-6">
      <div className="w-full max-w-[400px] bg-white rounded-[40px] p-10 shadow-xl">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-dark mb-1">
            New <span className="text-primary">Password</span>
          </h2>
          <p className="text-gray-400 text-xs font-light">
            Create a new password for {email}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-dark text-xs font-semibold mb-1.5 ml-1">
              New Password
            </label>
            <input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-primary/10 outline-none text-sm shadow-sm"
              required
            />
          </div>

          <div>
            <label className="block text-dark text-xs font-semibold mb-1.5 ml-1">
              Confirm Password
            </label>
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-primary/10 outline-none text-sm shadow-sm"
              required
            />
          </div>

          <button
            disabled={loading}
            className="w-full mt-4 bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-[#5558DD] transition-all active:scale-[0.99] shadow-lg shadow-primary/30 text-sm disabled:bg-indigo-300 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? "Saving..." : "Save New Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;