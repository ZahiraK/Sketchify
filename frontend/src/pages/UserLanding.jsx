import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../features/authSlice";
import { Palette, LogOut, ArrowRight } from "lucide-react"; // Optional: npm install lucide-react

const UserLanding = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleStartSelling = () => {
    // Takes the user to the "Artist Application" form
    navigate("/become-artist");
  };

  // const handleGoToDashboard = () => {
  //   // If they are already an artist, take them to the Artist Dashboard
  //   navigate('/artist/dashboard');
  // };

  const handleGoToCollection = () => {
    navigate("/artist/sketchbooks");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-poppins">
      {/* Imitating the Header from design */}
      <header className="w-full py-6 px-10 flex justify-between items-center border-b border-gray-50">
        <h2 className="text-xl font-bold text-dark italic">Sketchfiy</h2>
        <div className="flex items-center gap-6">
          <button
            onClick={handleLogout}
            className="text-gray-400 hover:text-red-500 transition-colors flex items-center gap-2 text-sm"
          >
            <LogOut size={16} /> Log Out
          </button>
          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-[#6567f1] overflow-hidden border border-gray-100">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="profile" className="w-full h-full object-cover" />
            ) : (
              <span>{user?.username?.[0]?.toUpperCase() || "U"}</span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        {/* Welcome Section */}
        <div className="mb-10">
          <h1 className="text-5xl font-bold text-dark mb-4">
            Welcome back, <br />
            <span className="text-primary">{user?.username || "Sara"}.</span>
          </h1>
          <p className="text-gray-500 max-w-md mx-auto">
            Ready to turn your physical sketchbooks into a digital legacy and
            global marketplace?
          </p>
        </div>

        {/* LOGICAL BUTTON: The "Become an Artist" Trigger */}
        <div className="flex flex-col sm:flex-row gap-4">
          {user?.is_artist ? (
            <button
              // onClick={handleGoToDashboard}
              onClick={handleGoToCollection}
              className="bg-primary text-white px-8 py-4 rounded-full font-bold shadow-lg shadow-primary/30 hover:scale-105 transition-transform flex items-center gap-3"
            >
              Go to Artist Studio <ArrowRight size={20} />
            </button>
          ) : (
            <button
              onClick={handleStartSelling}
              className="bg-dark text-white px-8 py-4 rounded-full font-bold hover:bg-opacity-90 transition-all flex items-center gap-3 border-2 border-dark"
            >
              <Palette size={20} /> Start Selling / Open Studio
            </button>
          )}

          <button className="px-8 py-4 rounded-full font-bold text-dark border-2 border-gray-100 hover:bg-gray-50 transition-all">
            Continue Browsing
          </button>
        </div>
      </main>
    </div>
  );
};

export default UserLanding;
