import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BookOpen, Bookmark, BookmarkCheck } from "lucide-react";
import toast from "react-hot-toast";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FollowButton from "../../components/UserLanding/FollowButton";
import { getImageUrl } from "../../utils/imageUrl";
import { navigateToSketchbook } from "../../utils/sketchbookNavigation";
import axiosInstance from "../../api/axios";

// Artist Card Component - Style like "Recommended for You"
const ArtistCard = ({ artist }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div 
      className="group relative rounded-[28px] bg-[#6f63ff] p-8 text-center text-white shadow-xl shadow-[#6f63ff]/30 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
      onClick={() => {
        if (artist.username) {
          navigate(`/profile/${artist.username}`);
        } else {
          console.warn("Artist username missing in search result for ID:", artist.id);
        }
      }}
    >
      <div className="mx-auto mb-6 h-32 w-32 overflow-hidden rounded-full border-4 border-white/10 shadow-md transition-transform duration-300 group-hover:scale-105">
        {artist.image ? (
          <img
            src={getImageUrl(artist.image)}
            alt={artist.username}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-white/20 flex items-center justify-center text-white text-4xl font-bold">
            {artist.username?.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      <h3 className="text-xl font-bold tracking-tight truncate group-hover:text-white/90">{artist.username}</h3>
      <p className="mb-8 mt-1 text-xs font-medium text-white/70 uppercase tracking-wider">
        {t("user.sketchify_suggested")}
      </p>

      <FollowButton
        userId={artist.id}
        initialFollowing={artist.is_following}
        size="md"
        showIcon={false}
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-2xl bg-white py-3 text-sm font-bold text-[#6f63ff] hover:bg-[#f8f7ff] shadow-md transition-all active:scale-[0.98]"
      />
    </div>
  );
};

// Sketchbook Card Component - Style like reference image
const SketchbookCard = ({ sketchbook }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isSaved, setIsSaved] = useState(sketchbook.is_saved || false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async (e) => {
    e.stopPropagation();
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await axiosInstance.post(`/sketchbooks/${sketchbook.id}/like`);
      setIsSaved(response.data.liked);
      if (response.data.liked) {
          toast.success(t("user.saved_library") || "Added to library");
      } else {
          toast.success(t("user.removed_library") || "Removed from library");
      }
    } catch (error) {
      console.error("Error saving sketchbook:", error);
      toast.error("Failed to update library");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      onClick={() => navigateToSketchbook(navigate, sketchbook)}
      className="group cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative overflow-hidden rounded-[24px] mb-3 aspect-square shadow-sm">
        {sketchbook.cover?.image ? (
          <img
            src={getImageUrl(sketchbook.cover.image)}
            alt={sketchbook.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{ backgroundColor: sketchbook.cover?.color ?? "#3B82F6" }}
          />
        )}
        
        {/* Arrow Button - Top Right */}
        <button
          className="absolute top-3 right-3 w-10 h-10 bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white shadow-md hover:bg-white/50 transition-all duration-300"
          onClick={(e) => {
            e.stopPropagation();
            navigateToSketchbook(navigate, sketchbook);
          }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7V17" />
          </svg>
        </button>
      </div>
      
      {/* Title and Bookmark Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-gray-900 truncate">
            {sketchbook.title}
          </h3>
          <p className="text-sm text-gray-400 mt-0.5">
            {sketchbook.user?.username}
          </p>
        </div>
        
        {/* Bookmark Button */}
        <button
          onClick={handleSave}
          disabled={isLoading}
          className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
            isSaved 
              ? "text-[#6f63ff]" 
              : "text-gray-300 hover:text-gray-400"
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="w-5 h-5 fill-current" />
          ) : (
            <Bookmark className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  );
};

export default function Search() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [results, setResults] = useState({ artists: [], sketchbooks: [] });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    console.log("Search query:", query);
    if (query) {
      setLoading(true);
      console.log("Making API call to /search?q=" + query);
      axiosInstance.get(`/search?q=${encodeURIComponent(query)}`)
        .then(response => {
          console.log("Search response:", response.data);
          if (response.data.success) {
            console.log("Artists:", response.data.data.artists);
            console.log("Sketchbooks:", response.data.data.sketchbooks);
            setResults(response.data.data);
          } else {
            console.error("API returned success=false", response.data);
          }
        })
        .catch(error => {
          console.error("Search error:", error);
          console.error("Error response data:", JSON.stringify(error.response?.data, null, 2));
          console.error("Error status:", error.response?.status);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setResults({ artists: [], sketchbooks: [] });
    }
  }, [query]);

  const allResults = [...results.artists.map(a => ({ ...a, type: "artist" })), 
                      ...results.sketchbooks.map(s => ({ ...s, type: "sketchbook" }))];

  const displayResults = activeTab === "all" ? allResults :
                         activeTab === "artists" ? results.artists.map(a => ({ ...a, type: "artist" })) :
                         results.sketchbooks.map(s => ({ ...s, type: "sketchbook" }));

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <Header />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-25 pb-8 w-full">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">
            {t("search.results_for") || "Search Results"} <span className="text-[#6f63ff]">Query</span>
          </h1>
          <p className="text-gray-500 max-w-2xl text-lg leading-relaxed">
            {query ? `"${query}"` : t("search.no_query") || "Enter a search term"}
          </p>
        </div>

        <div className="flex items-center gap-3 mb-8 border-b border-gray-200 pb-4">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all ${
              activeTab === "all"
                ? "bg-[#6f63ff] text-white shadow-[#6f63ff]/20"
                : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
            }`}
          >
            {t("search.all") || "All"} ({allResults.length})
          </button>
          <button
            onClick={() => setActiveTab("artists")}
            className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all ${
              activeTab === "artists"
                ? "bg-[#6f63ff] text-white shadow-[#6f63ff]/20"
                : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
            }`}
          >
            {t("search.artists") || "Artists"} ({results.artists.length})
          </button>
          <button
            onClick={() => setActiveTab("sketchbooks")}
            className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all ${
              activeTab === "sketchbooks"
                ? "bg-[#6f63ff] text-white shadow-[#6f63ff]/20"
                : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
            }`}
          >
            {t("search.sketchbooks") || "Sketchbooks"} ({results.sketchbooks.length})
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6f63ff]"></div>
          </div>
        ) : (
          <>
            {/* Artists Section - Style like "Recommended for You" */}
            {(activeTab === "all" || activeTab === "artists") && results.artists.length > 0 && (
              <div className="mb-12">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <span className="w-1 h-6 bg-[#6f63ff] rounded-full"></span>
                  {t("search.artists") || "Artists"}
                  <span className="text-sm font-normal text-gray-500">({results.artists.length})</span>
                </h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {results.artists.map((artist) => (
                    <ArtistCard key={`artist-${artist.id}`} artist={artist} />
                  ))}
                </div>
              </div>
            )}

            {/* Sketchbooks Section - Style like "Continue Where You Left Off" */}
            {(activeTab === "all" || activeTab === "sketchbooks") && results.sketchbooks.length > 0 && (
              <div className="mb-12">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <span className="w-1 h-6 bg-pink-500 rounded-full"></span>
                  {t("search.sketchbooks") || "Sketchbooks"}
                  <span className="text-sm font-normal text-gray-500">({results.sketchbooks.length})</span>
                </h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {results.sketchbooks.map((sketchbook) => (
                    <SketchbookCard key={`sketchbook-${sketchbook.id}`} sketchbook={sketchbook} />
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {query && results.artists.length === 0 && results.sketchbooks.length === 0 && (
              <div className="text-center py-20">
                <p className="text-gray-500 text-lg">{t("search.no_results") || "No results found"}</p>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
