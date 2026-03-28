import React, { useState, useMemo } from "react";

import { useSelector, useDispatch } from "react-redux";

import { useNavigate } from "react-router-dom";

import Header from "../components/Header";

import Footer from "../components/Footer";

import FollowButton from "../components/FollowButton";

import SuggestedUsers from "../components/SuggestedUsers";

import { logout } from "../features/authSlice";

import landingService from "../api/landingService";
import axiosInstance from "../api/axios";
import toast from "react-hot-toast";
import { getImageUrl } from "../utils/imageUrl";



const discoverCards = [

  {

    title: "Pencil Sketching",

    image:

      "https://lh3.googleusercontent.com/aida-public/AB6AXuCGF2up6BgRPC-86d-fD8vf0cMuSrk_rYe-ZVE0KsOVw72aBkJYD_c9y79rB25qb0cB7_pktT2N8eJ2TQ2lMmzPrWMT7vFbDD_CsP9_mFwljYa7lYJSM34MhF6Y4SWjzjlsdfklqD9i2DMtswTbH2_n7DpIxh1htF43K37VhI49vQuXKfDzr4uQHNzirqGO9U3rQAtgLX8RxM17bgU8GY9XruH9ueqw7T9RZianWswxOf7NayXSjzeb7skbAVXI49TsH-Vr3RD5f3k",

  },

  {

    title: "Watercolor Sketching",

    image:

      "https://lh3.googleusercontent.com/aida-public/AB6AXuAmax7py7oF8KyNKsxhrdBUMHriQ3OyhBz4r2_U7ysoOzPJsQM_tnrzAZQDcNWlN9R4fqBJ0qxAJ2Q-drzXlB0giNqcLCFcWq8FTBmMDKYEP-9xJWtu_Ai97qIRpwTSWAXajy173p4fD2CS4Tm8D5xedjus5FqInuyNu7BNL09Kp0omRqPetakTBb_DfZObumz0DPT2gnrRnCPGEiXegO2mVAZ-Dda_OCn14R9JhSsiHHXSTAOwUWLcytXEq08aZjbwLZogw6dIGtY",

  },

  {

    title: "Pen Sketching",

    image:

      "https://lh3.googleusercontent.com/aida-public/AB6AXuDU5n75H2UgMsw4Fp2cICYez8MvBQVzEcgOlGRiGAAFiIjh4XYVmjVOP2jK1LLnkia1GHwtaKgFdb5-6gtDrazM83bEw94cW5exj2O86UKSEr-Ve8RqfBQsm9q_LMMXGSqhfTDg9Gxv4Uk8XnlSjqSg9adchy0cta4LQeH3d7ANX5orA7AIwDLiFTqzbTBnCvd5k8p6ElTbPxcuA2VodcgIvJ8H2vWzKltpUyR0cpXXLQXKYV7BQN7XUOLp7ojEVWt2xhyUmDfAFOM",

  },

];









function CheckIcon() {
  return (
    <svg className="h-6 w-6 text-[#6f63ff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M4 6h16M4 12h16m-7 6h7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}



/* ─── SECTION HEADER ────────────────────────────────────────────────────── */

function SectionHeader({ title, accent, subtitle, buttonLabel, onButtonClick, multiline = false }) {

  return (

    <div className="mb-8 flex items-center justify-between gap-4">

      <div>

        <h2 className={`font-semibold tracking-tight text-gray-900 ${multiline ? "text-[28px] leading-tight" : "text-[34px]"}`}>

          {title} {multiline ? <br /> : null}

          <span className="text-[#6f63ff]">{accent}</span>

        </h2>

        <p className="mt-2 text-sm text-gray-400">{subtitle}</p>

      </div>

      {buttonLabel && (

        <button

          onClick={onButtonClick}

          className="rounded-lg bg-[#6f63ff] px-5 py-2 text-sm font-medium text-white hover:bg-[#5a45d1]"

        >

          {buttonLabel}

        </button>

      )}

    </div>

  );

}



/* ─── MAIN COMPONENT ────────────────────────────────────────────────────── */

const UserLanding = () => {

  const { user, loading: authLoading } = useSelector((state) => state.auth);

  const dispatch = useDispatch();

  const navigate = useNavigate();

  const [billing, setBilling] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [landingData, setLandingData] = useState({
    continueWhereYouLeftOff: [],
    recommendedForUser: [],
    liveSessions: []
  });

  const handleBecomeArtist = () => {
    navigate("/become-artist");
  };

  React.useEffect(() => {
    const fetchLandingData = async () => {
      try {
        setLoading(true);
        const data = await landingService.getLandingData();
        if (data.success) {
          setLandingData({
            continueWhereYouLeftOff: data.continueWhereYouLeftOff || [],
            recommendedForUser: data.recommendedForUser || [],
            liveSessions: data.liveSessions || []
          });
        } else {
          setError(data.message || "Failed to load landing data.");
        }
      } catch (err) {
        console.error("Failed to fetch landing data:", err);
        setError("Could not load personalized content.");
      } finally {
        setLoading(false);
      }
    };

    fetchLandingData();
  }, []);

  const handleLikeToggle = async (sketchbookId) => {
    try {
      const res = await axiosInstance.post(`/sketchbooks/${sketchbookId}/like`);
      const isLiked = res.data.liked;
      
      if (isLiked) {
        toast.success("Saved to your library!");
      } else {
        toast.success("Removed from library.");
      }

      // Update local state to reflect change immediately
      setLandingData(prev => ({
        ...prev,
        continueWhereYouLeftOff: prev.continueWhereYouLeftOff.map(item => 
          item.sketchbook_id === sketchbookId ? { ...item, is_liked: isLiked } : item
        )
      }));

    } catch (err) {
      toast.error("Failed to save sketchbook.");
    }
  };

  const displayName = user?.display_name || user?.username || "Sara";
  const avatarUrl = user?.avatar_url || null;





  // Lives suggested based on preferences and activity
  const liveSessions = landingData.liveSessions || [];

  if (authLoading && !user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#6f63ff]"></div>
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-white font-sans text-gray-800">

      <style>{`

        .hero-bg-dots {

          background-image: radial-gradient(#e3e3e3 1px, transparent 1px);

          background-size: 18px 18px;

        }

        .custom-scrollbar::-webkit-scrollbar { height: 6px; }

        .custom-scrollbar::-webkit-scrollbar-thumb { background: #7B61FF; border-radius: 999px; }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }

      `}</style>



      {/* ── HEADER ── */}

      <Header />



      {/* ── HERO ── */}

      <section className="hero-bg-dots relative overflow-hidden py-16 md:py-24">

        <div className="mx-auto max-w-7xl px-4 text-center">

          {/* Decorative images */}

          <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsrNhqG7l5mSTd-4TcOTmxuHIyJvI2f0O8mYd_3z0lr_OLeBtvETLqbyztQRjfya8Ev8T__ktHWwnhjeXQ0yDBjJA9xCZQnbUFd-sP9FIWsbQr8vWUa018-lpWBWvr2qZCPnp2keajsMqS8iPRqsWXAOcPE3Fmw300wusUAzEGIkiMGyYyA5XYvqrld2UM5RFSgg9TfI_T2bFS51yfJdI1mM1MPQ4jSP3smjHS6PtL8QxfuU_3YRRVUISqzvmIVjC24hDnex72qfM" alt="" className="absolute left-6 top-10 hidden h-24 w-24 rounded-xl object-cover shadow-lg md:block lg:left-8 lg:h-32 lg:w-24" />

          <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuByXTvWy6huFZTsDsZOzOMZXqLKSis-vs5H4KslqVbFb8wOLNSa5DDObNmRJ9M56SKgTmif0M442XaWwFqJK2afqrBtWEpGscsAxbFN29VhRl7771ETXmPaOKf0swI2UnvPtG6XdRExv9FziSTLoUJpXy0OSsSZP8k_wpyaLzOLN0EhFA0QR2rH8q1RWGxczPx9hRQjEM5QGZ3yNaeLqVQM7s2APXHHnRfgoragikyuyvy60ZDJllGNZeuJx_gtdHOwwfc4q6QMTRY" alt="" className="absolute right-8 top-12 hidden h-20 w-28 rounded-full object-cover shadow-lg md:block lg:right-24 lg:h-24 lg:w-36" />

          <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAH4ckJAwfhgEDbghOlClNj7MPXAeurxElGxyueaWQxtSoOQXHaLEv97F_4p2XSKmn1NLBIqE_SuQHQjkZmPvixzWvDSwLcWoRFNesuy8XHsfUknwWRdIMMVfEoLabXY2hggUvTVekf8XwoUn_dLb_3rqeEM8kmeR_xm9YPHt6LagyeWV75Pq9fOLzclFBdOnvF83HCmNveDNyc-NS6zf6NqZGio-NtJ02n0vTR2oLVDYlKTz5yJM5tpPyfmuYIcARLP1dA_4A3vCw" alt="" className="absolute bottom-2 left-8 hidden h-28 w-28 rounded-xl object-cover shadow-lg md:block lg:left-12 lg:h-36 lg:w-44" />

          <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuDKJFQSdnKXTsFhpYwKSBQhws7D5ZWR-u_bbW4fEDKnjR0loJg-4YPBVQzB04wUZfVtCn-dbOxmcYcVT3PbotHnA6Kx-ZenNkY9iHQW_Pa27SkAWjQjyirA2AjctRXt-31_vecPl3pXG_yQykmBapmlXv1xX0L-uK2brN2bzQrFnP9DBOnQDs2MG07myRP1gmniD_vr1eFTE270dgs2mFH7vc3YUjI50pACVmHhQjmRU3hPi0LoGvX51kg61ibTgehEQtX-bovnnjU" alt="" className="absolute bottom-16 right-4 hidden h-28 w-20 rounded-xl object-cover shadow-lg md:block lg:right-8 lg:h-40 lg:w-28" />



          <div className="relative z-10 mx-auto max-w-4xl">

            <h1 className="mb-6 text-5xl font-medium tracking-tight text-gray-900 md:text-7xl md:leading-[1.15]">

              Welcome back, <br />

              <span className="inline-flex items-center justify-center gap-4">

                {displayName}.

                <div className="h-14 w-14 rounded-full border-4 border-white shadow-md md:h-16 md:w-16 overflow-hidden relative flex shrink-0">
                  {avatarUrl ? (
                    <>
                      <img
                        src={getImageUrl(avatarUrl)}
                        alt={displayName}
                        className="h-full w-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                      />
                      <div className="h-full w-full bg-[#6f63ff] hidden items-center justify-center text-white text-2xl font-bold absolute inset-0">
                        {displayName?.charAt(0).toUpperCase()}
                      </div>
                    </>
                  ) : (
                    <div className="h-full w-full bg-[#6f63ff] flex items-center justify-center text-white text-2xl font-bold">
                      {displayName?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

              </span>

            </h1>

            <p className="mx-auto mb-8 max-w-xl text-sm leading-7 text-gray-500 md:text-base">

              Continue exploring interactive sketchbooks and live sessions from artists you follow.

            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">

              <button 
                onClick={() => navigate("/library")}
                className="rounded-xl border border-[#cfc8ff] px-7 py-3 text-sm font-medium text-[#6f63ff] hover:bg-[#f4f2ff]"
              >

                Go to my library

              </button>

              {user?.is_artist ? (

                <button

                  onClick={() => navigate("/artist")}

                  className="rounded-xl bg-[#6f63ff] px-7 py-3 text-sm font-medium text-white shadow-lg shadow-[#6f63ff]/20 hover:bg-[#5a45d1]"

                >

                  Go to my studio

                </button>

              ) : (

                <button

                  onClick={handleBecomeArtist}

                  className="rounded-xl bg-[#6f63ff] px-7 py-3 text-sm font-medium text-white shadow-lg shadow-[#6f63ff]/20 hover:bg-[#5a45d1]"

                >

                  Open Studio

                </button>

              )}

            </div>

          </div>

        </div>

      </section>



      {/* ── MAIN CONTENT ── */}

      <main className="mx-auto max-w-7xl space-y-24 px-4 py-16">



        {/* Continue Where You Left Off */}

        {landingData.continueWhereYouLeftOff.length > 0 && (
          <section id="featured" className="py-20 px-6">
            <div className="max-w-7xl mx-auto w-full">
              <div className="flex flex-wrap justify-between items-center gap-4 mb-12">
                <h2 className="text-3xl font-bold">
                  Continue Where You <span className="text-indigo-500">Left Off</span>
                </h2>
                <button
                  className="px-5 py-2 text-white rounded-md hover:opacity-90 text-sm bg-indigo-500"
                  onClick={() => navigate("/history")}
                >
                  See more
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
                </div>
              ) : error ? (
                <p className="text-red-500">{error}</p>
              ) : (
                <>
                  <p className="text-gray-600 mb-8 text-sm">
                    Pick up right where you stopped and keep exploring without losing your progress.
                  </p>

                  <div className="sessions-grid">
                    {landingData.continueWhereYouLeftOff.map((card, index) => (
                      <div
                        key={index}
                        className="group cursor-pointer min-w-0"
                        onClick={() => navigate(`/sketchbook/${card.sketchbook_id}`)}
                      >
                        <div className="relative overflow-hidden rounded-[22px] mb-4 aspect-square shadow-sm">
                          <img
                            src={getImageUrl(card.image) || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800"}
                            alt={card.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-300" />
                          <button
                            className="absolute top-4 right-4 w-12 h-12 bg-white/20 backdrop-blur-md border border-white/40 rounded-full flex items-center justify-center text-white shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/sketchbook/${card.sketchbook_id}`);
                            }}
                          >
                            <svg
                              className="w-6 h-6"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M7 17L17 7M17 7H7M17 7V17"
                              />
                            </svg>
                          </button>
                        </div>

                        <div className="flex justify-between items-start px-1">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-xl font-medium text-gray-900 mb-1 truncate">
                              {card.title}
                            </h3>
                            <p className="text-sm text-gray-400 font-normal">
                              {card.last_viewed_at}
                            </p>
                          </div>
                           <button
                             className={`ml-4 transition-colors ${card.is_liked ? "text-[#6f63ff]" : "text-gray-400 hover:text-[#6f63ff]"}`}
                             onClick={(e) => {
                               e.stopPropagation();
                               handleLikeToggle(card.sketchbook_id);
                             }}
                           >
                             <svg className="w-7 h-7" fill={card.is_liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                               <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                             </svg>
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        )}



        {/* Recommended for You */}
        <section id="recommended">
        <SectionHeader
          title="Recommended"
          accent="for You"
          subtitle="Discover artists selected based on your interests and activity."
          buttonLabel="See All"
          onButtonClick={() => navigate("/recommended-artists")}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse relative rounded-[28px] bg-gray-100 h-64 w-full"></div>
            ))
          ) : landingData.recommendedForUser.length > 0 ? (
            landingData.recommendedForUser.map((artist) => (
              <div key={artist.id} className="group relative rounded-[28px] bg-[#6f63ff] p-8 text-center text-white shadow-xl shadow-[#6f63ff]/30 transition-all duration-300 hover:-translate-y-1">
                {/* Dismiss Button */}
                <button
                  className="absolute top-4 right-4 p-1 text-white/60 hover:text-white transition-colors"
                  onClick={() => {
                    setLandingData(prev => ({
                      ...prev,
                      recommendedForUser: prev.recommendedForUser.filter(a => a.id !== artist.id)
                    }));
                  }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div className="mx-auto mb-6 h-32 w-32 overflow-hidden rounded-full border-4 border-white/10 shadow-md">
                  <img
                    src={getImageUrl(artist.image) || `https://i.pravatar.cc/150?u=${artist.id}`}
                    alt={artist.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <h3 className="text-xl font-bold tracking-tight">{artist.name}</h3>
                <p className="mb-8 mt-1 text-xs font-medium text-white/70 uppercase tracking-wider">Sketchify Suggested</p>

                <FollowButton
                  userId={artist.id}
                  initialFollowing={artist.is_following}
                  size="md"
                  showIcon={false}
                  className="w-full rounded-2xl bg-white py-3 text-sm font-bold text-[#6f63ff] hover:bg-[#f8f7ff] shadow-md transition-all active:scale-[0.98]"
                />
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500">No recommendations available at the moment.</p>
          )}
        </div>
        </section>



        {/* Discover More */}

        <section id="discover">

          <SectionHeader
            title="Discover"
            accent="More"
            subtitle="Explore new styles, fresh sketchbooks, and creators from across the platform."
            buttonLabel="See All"
            onButtonClick={() => navigate("/artists")}
          />

          <div className="grid gap-8 md:grid-cols-3">

            {discoverCards.map((item) => (
              <div 
                key={item.title} 
                className="group cursor-pointer"
                onClick={() => {
                  const filter = item.title.includes("Pencil") ? "Pencil Sketching" : 
                                item.title.includes("Watercolor") ? "Watercolor" : 
                                item.title.includes("Pen") ? "Pencil Sketching" : item.title;
                  navigate(`/artists?category=${encodeURIComponent(filter)}`);
                }}
              >

                <div className="rounded-[30px] bg-[#bfb8ff] p-4 transition duration-300 group-hover:-translate-y-2">

                  <div className="mb-3 flex justify-center">

                    <span className="h-3 w-3 rounded-full bg-[#6f63ff]" />

                  </div>

                  <div className="overflow-hidden rounded-2xl shadow-xl">

                    <img src={item.image} alt={item.title} className="aspect-[4/3] w-full object-cover" />

                  </div>

                  <div className="mt-4 rounded-xl bg-white px-3 py-3 text-center shadow-sm">

                    <span className="text-lg font-semibold text-gray-800">{item.title}</span>

                  </div>

                </div>

              </div>

            ))}

          </div>

        </section>



        {/* Live & Upcoming Sessions */}

        <section id="livesession" className="py-20 px-6 bg-gray-50">

          <div className="max-w-7xl w-full mx-auto">

            <div className="flex flex-wrap justify-between items-center gap-4 mb-12">

              <h2 className="text-3xl font-bold mb-2">

                Live & Upcoming <span className="text-indigo-500">Sessions</span>

              </h2>

              <button

                className="px-5 py-2 text-white rounded-md hover:opacity-90 text-sm bg-indigo-500"

                onClick={() => navigate("/live-sessions")}

              >

                See more

              </button>

            </div>



            <p className="text-gray-600 text-sm mb-8">

              Join live art sessions with professional artists

            </p>



            <div className="sessions-grid">

              {liveSessions.map((session, index) => (

                <div

                  key={session.id || index}

                  onClick={() => handleSessionClick(session.title)}

                  className="min-w-0 bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105 transform"

                >

                  <div className="relative aspect-[4/5]">

                    <img
                      src={getImageUrl(session.image) || "https://via.placeholder.com/400x500?text=Session"}
                      alt={session.title}
                      className="w-full h-full object-cover cursor-pointer"
                    />

                    <div

                      className={`absolute top-3 right-3 ${session.status === 'live' ? 'bg-red-500 animate-pulse' : 'bg-indigo-500'} text-white px-2 py-1 rounded text-xs font-semibold cursor-pointer`}

                    >

                      {session.status === 'live' ? 'LIVE' : 'SCHEDULED'}

                    </div>

                  </div>

                  <div className="p-4 min-w-0">

                    <h3 className="font-semibold mb-1 text-sm truncate">

                      {session.title}

                    </h3>

                    <p className="text-xs text-gray-600 mb-2">{session.artist}</p>

                    <div className="flex items-center gap-2 text-xs text-gray-500">

                      <span>{session.scheduled_at ? new Date(session.scheduled_at).toLocaleDateString() : 'TBD'}</span>

                      <span>•</span>

                      <span>{session.scheduled_at ? new Date(session.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD'}</span>

                    </div>

                  </div>

                </div>

              ))}

              {liveSessions.length === 0 && !loading && (

                <div className="col-span-full py-12 text-center text-gray-500 italic">

                  No live sessions available at the moment. Check back later!

                </div>

              )}

            </div>


          </div>

        </section>

      </main>



      {/* ── FOR ARTISTS PLANS ── */}

      <ForArtistsPlans />



      {/* ── FOOTER ── */}

      <Footer />

    </div>

  );

};



export default UserLanding;



export function ForArtistsPlans() {

  const [billing, setBilling] = useState("monthly");



  const [selectedPlanId, setSelectedPlanId] = useState("pro");



  const plans = useMemo(

    () => [

      {

        id: "basic",



        name: "Basic Plan",



        description:

          "Perfect for beginners starting their digital sketchbook journey.",



        monthly: 0,



        yearly: 0 * 10,



        features: [

          "Upload up to 1 sketchbooks",

          "Basic analytics",

          "Community support",

        ],

      },



      {

        id: "pro",



        name: "Professional Plan",



        description: "Best for active artists who want to grow their audience.",



        monthly: 500,



        yearly: 500 * 10,



        features: [

          "Unlimited sketchbooks",

          "Advanced analytics",

          "Priority support",

          "Live drawing sessions",

        ],



        badge: "Most popular",

      },



      {

        id: "premium",



        name: "Premium Plan",



        description: "For creators who want full control and monetization.",



        monthly: 800,



        yearly: 800 * 10,



        features: [

          "Everything in Pro",

          "Sell digital sketchbooks",

          "AI sketch processing",

          "Exclusive promotion",

        ],

      },

    ],



    [],

  );



  const priceFor = (p) => (billing === "monthly" ? p.monthly : p.yearly);



  const periodLabel = billing === "monthly" ? "Monthly" : "Yearly";



  const selectedPlan = plans.find((p) => p.id === selectedPlanId);



  return (

    <section id="forarticle" className="bg-white py-20 px-6">

      <div className="max-w-7xl mx-auto w-full">

        <div className="mb-12">

          <h2 className="text-3xl font-bold mb-2">

            Our Special Plans{" "}

            <span className="text-indigo-500">For Our Artist</span>

          </h2>



          <p className="text-gray-600 text-sm">

            Create your own studio and have full control over your design

          </p>

        </div>



        <div className="rounded-md bg-[#c8ccff] p-6 md:p-10">

          <div className="flex items-start justify-between gap-4">

            <div>

              <h3 className="text-lg font-semibold text-white">

                Create Your Own Studio

              </h3>



              <p className="mt-1 text-[11px] text-white/80">

                Have Full Control Over Your Design

              </p>

            </div>



            <button

              className="h-7 rounded-md bg-[#6b6bff] px-3 text-[11px] font-semibold text-white hover:opacity-90"

              onClick={() => (window.location.href = "/auth")}

            >

              View Plans

            </button>

          </div>



          <div className="mt-8 grid gap-6 md:grid-cols-2">

            <div className="rounded-xl bg-white p-5 shadow-sm">

              <div className="mx-auto flex w-full max-w-[320px] rounded-full bg-[#eef2ff] p-1">

                <button

                  onClick={() => setBilling("monthly")}

                  className={[

                    "w-1/2 rounded-full py-2 text-xs font-semibold transition",



                    billing === "monthly"

                      ? "bg-white text-[#6b6bff] shadow"

                      : "text-slate-600",

                  ].join(" ")}

                >

                  Monthly

                </button>



                <button

                  onClick={() => setBilling("yearly")}

                  className={[

                    "w-1/2 rounded-full py-2 text-xs font-semibold transition",



                    billing === "yearly"

                      ? "bg-[#6b6bff] text-white shadow"

                      : "text-slate-600",

                  ].join(" ")}

                >

                  Yearly

                </button>

              </div>



              <div className="mt-6">

                <div className="flex items-start justify-between gap-3">

                  <div>

                    <p className="text-sm font-bold text-slate-900">

                      {selectedPlan?.name}

                    </p>



                    <p className="mt-1 text-xs text-slate-500">

                      {selectedPlan?.description}

                    </p>

                  </div>



                  <div className="text-right">

                    <p className="text-sm font-extrabold text-slate-900">

                      {selectedPlan ? priceFor(selectedPlan) : ""} MAD

                    </p>



                    <p className="text-[10px] text-slate-400">{periodLabel}</p>

                  </div>

                </div>



                <ul className="mt-5 space-y-3 text-sm text-slate-700">

                  {selectedPlan?.features?.map((f) => (

                    <Feature key={f} text={f} />

                  ))}

                </ul>

              </div>

            </div>



            <div className="space-y-3">

              {plans.map((p) => {

                const active = p.id === selectedPlanId;



                return (

                  <button

                    key={p.id}

                    onClick={() => setSelectedPlanId(p.id)}

                    className={[

                      "w-full rounded-xl bg-white px-4 py-4 text-left shadow-sm transition",



                      active

                        ? "ring-2 ring-[#6b6bff] shadow-md"

                        : "hover:shadow-md",

                    ].join(" ")}

                  >

                    <div className="flex items-start justify-between gap-3">

                      <div className="flex items-start gap-2">

                        <span

                          className={[

                            "mt-1 inline-flex h-3 w-3 rounded-full border",



                            active

                              ? "border-[#6b6bff] bg-[#6b6bff]"

                              : "border-slate-300 bg-white",

                          ].join(" ")}

                        />



                        <div>

                          <div className="flex items-center gap-2">

                            <span className="text-xs font-semibold text-slate-800">

                              {p.name}

                            </span>



                            {p.badge ? (

                              <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-[10px] font-semibold text-[#6b6bff]">

                                {p.badge}

                              </span>

                            ) : null}

                          </div>



                          <p className="mt-1 text-[11px] text-slate-400">

                            {p.description}

                          </p>

                        </div>

                      </div>



                      <div className="text-right">

                        <p className="text-sm font-bold text-slate-900">

                          {priceFor(p)} MAD

                        </p>



                        <p className="text-[10px] text-slate-400">

                          {periodLabel}

                        </p>

                      </div>

                    </div>

                  </button>

                );

              })}

            </div>

          </div>

        </div>

      </div>

    </section>

  );

}



function Feature({ text }) {

  return (

    <li className="flex items-center justify-between gap-3">

      <span className="text-sm">{text}</span>



      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#eef2ff] text-[#6b6bff]">

        ✓

      </span>

    </li>

  );

}

