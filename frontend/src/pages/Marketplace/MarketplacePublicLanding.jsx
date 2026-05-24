import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, Sparkles, BookOpen, Brush, MonitorPlay } from "lucide-react";
import { useSelector } from "react-redux";
import axiosInstance from "../../api/axios";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

const MarketplacePublicLanding = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [trending, setTrending] = useState([]);

  useEffect(() => {
    // Fetch a few trending sketchbooks for the preview
    axiosInstance
      .get("/marketplace", { params: { sort: "popular", limit: 4 } })
      .then((res) => {
        // Just take the first 4 if the API doesn't support limit properly
        setTrending(res.data.data ? res.data.data.slice(0, 4) : []);
      })
      .catch(() => {});
  }, []);

  const handleBrowseClick = () => {
    navigate("/marketplace");
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col font-sans overflow-x-hidden">
      <Header />

      <main className="flex-1 pt-24 pb-16">
        {/* HERO SECTION */}
        <section className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Content */}
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-sm font-semibold mb-6 animate-fade-in-up">
                <Sparkles size={16} />
                <span>The Premier Marketplace for Creatives</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 leading-[1.1] tracking-tight mb-6 animate-fade-in-up animation-delay-100">
                Discover the <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">
                  World's Best
                </span> <br/>
                Sketchbooks
              </h1>
              <p className="text-lg text-gray-500 mb-8 max-w-xl leading-relaxed animate-fade-in-up animation-delay-200">
                Explore thousands of inspiring sketchbooks from top industry artists. Take a look inside with our interactive 3D viewer, and unlock your creative potential.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up animation-delay-300">
                <button
                  onClick={handleBrowseClick}
                  className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-indigo-600 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/20 flex items-center justify-center gap-2 group"
                >
                  Start Browsing
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
                {!user && (
                  <button
                    onClick={() => navigate("/auth")}
                    className="px-8 py-4 bg-white text-gray-900 border border-gray-200 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-colors duration-300 flex items-center justify-center"
                  >
                    Join the Community
                  </button>
                )}
              </div>
              
              <div className="mt-10 flex items-center gap-6 text-sm text-gray-400 font-medium animate-fade-in-up animation-delay-400">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  High Quality
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  Instant Access
                </div>
              </div>
            </div>

            {/* Right Graphics */}
            <div className="relative h-[500px] lg:h-[600px] w-full flex items-center justify-center animate-fade-in">
              {/* Background Glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-indigo-200 via-purple-100 to-pink-100 rounded-full blur-3xl opacity-50 z-0"></div>
              
              {/* Floating Cards (Mockup) */}
              <div className="relative z-10 w-full max-w-md h-full perspective-1000">
                <div className="absolute top-[10%] left-[5%] w-[80%] aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl rotate-[-6deg] hover:rotate-0 transition-transform duration-500 ease-out border-4 border-white">
                  <img src="https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80" alt="Sketchbook" className="w-full h-full object-cover" />
                </div>
                <div className="absolute top-[30%] right-[-5%] w-[75%] aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl rotate-[8deg] hover:rotate-0 transition-transform duration-500 ease-out border-4 border-white z-20">
                  <img src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80" alt="Art" className="w-full h-full object-cover" />
                </div>
                
                {/* Floating Badge */}
                <div className="absolute bottom-[15%] left-[-10%] bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl z-30 flex items-center gap-4 animate-bounce-slow">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white">
                    <Brush size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Featured</p>
                    <p className="text-sm font-extrabold text-gray-900">Mastering Portraits</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* TRENDING PREVIEW SECTION */}
        <section className="py-20 bg-white border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-4">
              <div>
                <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Trending Now</h2>
                <p className="text-gray-500 max-w-2xl">Discover what the community is loving right now. Get inspired by these top-rated sketchbooks.</p>
              </div>
              <button 
                onClick={handleBrowseClick}
                className="text-indigo-600 font-bold hover:text-indigo-700 flex items-center gap-1"
              >
                View all <ArrowRight size={16} />
              </button>
            </div>

            {trending.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {trending.map((item) => (
                  <div key={item.id} className="group cursor-pointer" onClick={() => navigate(`/marketplace/${item.artist?.username}/${item.id}`)}>
                    <div className="relative aspect-[4/3] rounded-3xl overflow-hidden mb-4 bg-gray-100">
                      <img src={item.cover} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-indigo-600 transition-colors">{item.title}</h3>
                    <p className="text-sm text-gray-500 mb-2">By {item.artist?.display_name || item.artist?.username}</p>
                    <p className="font-extrabold text-gray-900">MAD {item.price_personal}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[4/3] bg-gray-200 rounded-3xl mb-4"></div>
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-5 bg-gray-200 rounded w-1/4"></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CATEGORIES / MEDIUMS */}
        <section className="py-24 bg-[#fafafa]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-12">Explore by Medium</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { name: "Digital", icon: <MonitorPlay size={32} />, color: "bg-blue-50 text-blue-600" },
                { name: "Watercolor", icon: <Brush size={32} />, color: "bg-cyan-50 text-cyan-600" },
                { name: "Pencil", icon: <BookOpen size={32} />, color: "bg-amber-50 text-amber-600" },
                { name: "Oil", icon: <Sparkles size={32} />, color: "bg-purple-50 text-purple-600" },
              ].map((category) => (
                <div 
                  key={category.name} 
                  onClick={() => navigate(`/marketplace?search=${category.name}`)}
                  className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-4 group"
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform ${category.color}`}>
                    {category.icon}
                  </div>
                  <h3 className="font-bold text-gray-900">{category.name}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <Footer />
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes bounceSlow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }
        .animate-fade-in {
          animation: fadeIn 1s ease-out forwards;
          opacity: 0;
        }
        .animate-bounce-slow {
          animation: bounceSlow 4s ease-in-out infinite;
        }
        .animation-delay-100 { animation-delay: 0.1s; }
        .animation-delay-200 { animation-delay: 0.2s; }
        .animation-delay-300 { animation-delay: 0.3s; }
        .animation-delay-400 { animation-delay: 0.4s; }
        .perspective-1000 { perspective: 1000px; }
      `}} />
    </div>
  );
};

export default MarketplacePublicLanding;
