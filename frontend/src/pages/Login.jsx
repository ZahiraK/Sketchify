import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import {
  loginUser,
  registerUser,
  socialLogin,
  clearError,
} from "../features/authSlice";

// Images
import artistPainting from "../assets/images/auth/painting.png";
import sketchbook from "../assets/images/auth/sketchbook.png";
import handsDrawing from "../assets/images/auth/hands.png";

// --- SUB-COMPONENTS ---
const InputField = ({
  label,
  type,
  placeholder,
  name,
  value,
  onChange,
  maxLength,
  styleClass,
}) => (
  <div className="mb-4">
    <label className="block text-dark text-xs font-semibold mb-1.5 ml-1">
      {label}
    </label>
    <div className="relative">
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        placeholder={placeholder}
        className={`w-full px-5 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm text-dark placeholder-gray-400 bg-white shadow-sm ${styleClass || ""}`}
      />
    </div>
  </div>
);

const GoogleIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);
const AppleIcon = () => (
  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.6 5.23.34 6.97-.63 1.76-1.57 3.5-2.39 4.24zm-4.12-17c-.49 2.3-3.13 4.3-5.44 4.13C7.1 4.42 10.71 1.67 12.93 3.28z" />
  </svg>
);

// --- MAIN COMPONENT ---
const Login = () => {
  const location = useLocation();

  const [view, setView] = useState(location.state?.view || "login");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    code: "",
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((state) => state.auth);

  // SOCIAL HANDLERS 
  const handleGoogleLogin = () => {
    dispatch(
      socialLogin({
        username: "Google_User_" + Math.floor(Math.random() * 1000),
        email: "zahira.google@mail.com",
      }),
    );
  };

  const handleAppleLogin = () => {
    dispatch(
      socialLogin({
        username: "Apple_User_" + Math.floor(Math.random() * 1000),
        email: "zahira.apple@icloud.com",
      }),
    );
  };

  const switchView = (newView) => {
    dispatch(clearError());
    setView(newView);
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (view === "login")
      dispatch(
        loginUser({ email: formData.email, password: formData.password }),
      );
    else if (view === "register") dispatch(registerUser(formData));
    else if (view === "forgot") {
      alert(`Reset link sent to ${formData.email}`);
      switchView("login");
    } else if (view === "verify") {
      if (formData.code.length === 6)
        alert("🎉 Account Verified! Welcome to Sketchify.");
      else alert("Please enter a valid 6-digit code.");
    }
  };

  useEffect(() => {
    if (user) {
      if (!user.is_verified) {
        switchView("verify");
      } else {
        // Verified! Check Role and Redirect
        if (user.is_admin) {
          console.log("Redirecting to Admin...");
          navigate("/admin");
        } else {
          console.log("Redirecting to User Feed...");
          navigate("/user");
        }
      }
    }
  }, [user, navigate]);

  // UI Helpers
  const getHeader = () =>
    view === "login" ? (
      <>
        Welcome <span className="text-primary">Back</span>
      </>
    ) : view === "register" ? (
      <>
        Join <span className="text-primary">Sketchfiy</span>
      </>
    ) : view === "verify" ? (
      <>
        Verify <span className="text-primary">Email</span>
      </>
    ) : (
      <>
        Reset <span className="text-primary">Password</span>
      </>
    );
  const getSubHeader = () =>
    view === "login"
      ? "Please enter your details"
      : view === "register"
        ? "Start your creative journey"
        : view === "verify"
          ? `We sent a code to ${formData.email}`
          : "Enter your email for a link";
  const getButtonText = () =>
    loading
      ? "Processing..."
      : view === "login"
        ? "Sign In"
        : view === "register"
          ? "Create Account"
          : view === "verify"
            ? "Verify & Continue"
            : "Send Reset Link";

  return (
    <div className="min-h-screen md:h-screen w-full bg-secondary flex flex-col md:flex-row font-poppins overflow-x-hidden">
      {/* LEFT SIDE */}
      <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col items-center justify-center relative shrink-0">
        <div className="w-full max-w-[400px] flex flex-col gap-9 mt-12 md:-mt-32">
          <div className="text-center md:text-left">
            <h3 className="text-primary text-xl font-bold mb-3 tracking-wide">
              Sketchfiy
            </h3>
            <h1 className="text-4xl font-bold mb-4 leading-tight text-white">
              Your Sketchbook <br className="hidden md:block" /> Digitizes
            </h1>
            <p className="text-sm opacity-90 font-normal leading-relaxed text-white">
              Join 100,000+ artists who are transforming their physical sketches
              into a digital legacy and global marketplace.
            </p>
          </div>
          <div className="hidden md:block w-full h-[250px]">
            <div className="grid grid-cols-2 gap-4 h-full">
              <div className="rounded-[18px] overflow-hidden h-full shadow-lg">
                <img
                  src={artistPainting}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  alt="art"
                />
              </div>
              <div className="flex flex-col gap-4 h-full">
                <div className="h-1/2 rounded-[18px] overflow-hidden shadow-lg">
                  <img
                    src={sketchbook}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    alt="book"
                  />
                </div>
                <div className="h-1/2 rounded-[18px] overflow-hidden shadow-lg">
                  <img
                    src={handsDrawing}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    alt="hands"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="w-full md:w-1/2 bg-white rounded-t-[40px] md:rounded-t-none md:rounded-tl-[100px] flex flex-col items-center justify-center relative z-20 py-12 md:py-0 shadow-[-10px_-10px_30px_rgba(0,0,0,0.05)] md:shadow-none mb-[-2px]">
        <div className="w-full max-w-[400px] px-8 md:px-0">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-dark mb-1">{getHeader()}</h2>
            <p className="text-gray-400 text-xs font-light">{getSubHeader()}</p>
            {error && (
              <p className="text-red-500 text-xs mt-2 bg-red-50 py-1 rounded border border-red-100">
                {error}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            {view === "register" && (
              <InputField
                label="Username"
                type="text"
                placeholder="unique_username"
                name="username"
                value={formData.username}
                onChange={handleChange}
              />
            )}
            {view !== "verify" && (
              <InputField
                label="E-mail"
                type="email"
                placeholder="example@mail.com"
                name="email"
                value={formData.email}
                onChange={handleChange}
              />
            )}
            {(view === "login" || view === "register") && (
              <InputField
                label="Password"
                type="password"
                placeholder="Password ..."
                name="password"
                value={formData.password}
                onChange={handleChange}
              />
            )}
            {view === "verify" && (
              <InputField
                label="Verification Code"
                type="text"
                placeholder="Ex: 482911"
                name="code"
                value={formData.code}
                onChange={handleChange}
                maxLength={6}
                styleClass="text-center text-lg tracking-[0.5em] font-bold text-primary"
              />
            )}

            {view === "login" && (
              <div className="flex justify-end mb-6 mt-1">
                <button
                  type="button"
                  onClick={() => switchView("forgot")}
                  className="text-xs text-gray-400 hover:text-primary transition-colors font-medium cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
            )}
            {view === "verify" && (
              <div className="flex justify-end mb-6 mt-1">
                <button
                  type="button"
                  className="text-xs text-gray-400 hover:text-primary transition-colors font-medium cursor-pointer"
                >
                  Resend Code
                </button>
              </div>
            )}

            <button
              disabled={loading}
              className="w-full mt-4 bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-[#5558DD] transition-all active:scale-[0.99] shadow-lg shadow-primary/30 text-sm tracking-wide disabled:bg-indigo-300 disabled:cursor-not-allowed cursor-pointer"
            >
              {getButtonText()}
            </button>
          </form>

          <div className="text-center mt-6 text-sm text-gray-600">
            {view === "login" && (
              <>
                Don't have an account?{" "}
                <button
                  onClick={() => switchView("register")}
                  className="text-gray-800 font-bold hover:underline ml-1 cursor-pointer"
                >
                  Sign up free
                </button>
              </>
            )}
            {view === "register" && (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => switchView("login")}
                  className="text-gray-800 font-bold hover:underline ml-1 cursor-pointer"
                >
                  Sign in
                </button>
              </>
            )}
            {(view === "forgot" || view === "verify") && (
              <button
                onClick={() => switchView("login")}
                className="text-gray-800 font-bold hover:underline ml-1 cursor-pointer"
              >
                Back to Login
              </button>
            )}
          </div>

          {(view === "login" || view === "register") && (
            <>
              <div className="relative flex items-center py-6">
                <div className="flex-grow border-t border-gray-100"></div>
                <span className="flex-shrink mx-4 text-gray-300 text-[10px] font-bold uppercase tracking-widest">
                  Or continue with
                </span>
                <div className="flex-grow border-t border-gray-100"></div>
              </div>
              <div className="flex gap-4 mb-6">
                <button
                  onClick={handleGoogleLogin}
                  className="flex-1 bg-gray-50 h-11 rounded-xl flex justify-center items-center border border-gray-100 hover:bg-gray-100 transition-all shadow-sm cursor-pointer active:scale-95"
                >
                  <GoogleIcon />
                </button>
                <button
                  onClick={handleAppleLogin}
                  className="flex-1 bg-gray-50 h-11 rounded-xl flex justify-center items-center border border-gray-100 hover:bg-gray-100 transition-all shadow-sm cursor-pointer active:scale-95"
                >
                  <AppleIcon />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
