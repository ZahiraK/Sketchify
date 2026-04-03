import React, { useState, useEffect, useCallback, useRef } from "react";
import { Search, LayoutGrid, Plus, Globe, Lock, Search as SearchIcon, ChevronLeft, ChevronRight, BookmarkPlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import LibraryCard from "../../components/UserLanding/LibraryCard";
import SketchbookCardSkeleton from "../../components/ArtistStudio/SketchbookCardSkeleton";
import SaveToListModal from "../../components/UserLanding/SaveToListModal";
import { getImageUrl } from "../../utils/imageUrl";

const MyLibrary = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth?.user);

  const [activeTab, setActiveTab] = useState("Lists"); // "Lists" | "Likes"

  // States for Likes
  const [likes, setLikes] = useState([]);
  const [loadingLikes, setLoadingLikes] = useState(false);

  // States for Lists
  const [lists, setLists] = useState([]);
  const [loadingLists, setLoadingLists] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [saveModalOpenFor, setSaveModalOpenFor] = useState(null); // to handle recommendation saves
  const carouselRef = useRef(null);

  // States for Recommendations
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  // Fetch Likes
  const fetchLikes = useCallback(async () => {
    setLoadingLikes(true);
    try {
      const res = await axiosInstance.get("/library");
      setLikes(res.data.data);
    } catch (err) {
      toast.error(t("library.load_error") || "Failed to load likes");
    } finally {
      setLoadingLikes(false);
    }
  }, [t]);

  // Fetch Lists
  const fetchLists = useCallback(async () => {
    setLoadingLists(true);
    try {
      const res = await axiosInstance.get("/library-lists");
      setLists(res.data.data);
    } catch (err) {
      toast.error("Failed to load lists");
    } finally {
      setLoadingLists(false);
    }
  }, []);

  // Fetch Recommendations
  const fetchRecommendations = useCallback(async () => {
    setLoadingRecommendations(true);
    try {
      const res = await axiosInstance.get("/library/recommendations");
      setRecommendations(res.data.data);
    } catch (err) {
      console.error("Failed to load recommendations");
    } finally {
      setLoadingRecommendations(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "Lists") {
      fetchLists();
    } else {
      fetchLikes();
    }
  }, [activeTab, fetchLists, fetchLikes]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  const handleUnsaveLike = async (id) => {
    try {
      await axiosInstance.post(`/sketchbooks/${id}/like`); 
      setLikes((prev) => prev.filter((s) => s.id !== id));
      toast.success(t("library.removed") || "Removed from likes");
    } catch (err) {
      toast.error("Error removing from likes");
    }
  };

  const scrollAmount = 300;

  const fallbackImages = [
    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1582201942988-13e60e4556ee?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800"
  ];

  const handleScroll = (direction) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  const handleListClick = (listId) => {
    navigate(`/library/lists/${listId}`);
  };

  // Original List Thumbnail Grid Component
  const ListThumbnail = ({ thumbnails }) => {
    // Fill up to 4 thumbnails
    const validThumbnails = Array.isArray(thumbnails) ? thumbnails : [];
    const displayThumbnails = [...validThumbnails];
    while (displayThumbnails.length < 4) {
      displayThumbnails.push(null);
    }

    return (
      <div className="w-full aspect-square xl:aspect-[4/3] grid grid-cols-2 grid-rows-2 gap-[2px] bg-gray-200 overflow-hidden rounded-2xl">
        {displayThumbnails.slice(0, 4).map((thumb, idx) => (
          <div key={idx} className="w-full h-full bg-gray-100 flex items-center justify-center relative">
            {thumb ? (
              thumb.startsWith('#') ? (
                <div className="w-full h-full" style={{ backgroundColor: thumb }} />
              ) : (
                <img src={thumb} alt="" className="w-full h-full object-cover" />
              )
            ) : (
              <div className="w-full h-full bg-gray-50" />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-poppins flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pt-24 pb-16">
        
        {/* Title & Stats */}
        <div className="mb-10 mt-4">
            <h1 className="text-4xl font-black text-[#0F172A] tracking-tight mb-2">
              {activeTab === "Lists" ? "My lists" : "My Likes"}
            </h1>
            <p className="text-[#8895A6] text-[15px] max-w-2xl leading-relaxed">
              {activeTab === "Lists"
                ? "Organize your go-to artists and favorite sketchbooks into custom lists you can easily access."
                : "Discover and browse the sketchbooks you've liked."}
            </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex border-b border-gray-200 mb-10 w-full">
          <button
            className={`px-8 py-3 text-[15px] font-bold border-b-2 transition-colors ${
              activeTab === "Lists" 
                ? "border-[#6366F1] text-[#0F172A]" 
                : "border-transparent text-[#8895A6] hover:text-[#0F172A]"
            }`}
            onClick={() => setActiveTab("Lists")}
          >
            My Lists
          </button>
          <button
            className={`px-8 py-3 text-[15px] font-bold border-b-2 transition-colors ${
              activeTab === "Likes" 
                ? "border-[#6366F1] text-[#0F172A]" 
                : "border-transparent text-[#8895A6] hover:text-[#0F172A]"
            }`}
            onClick={() => setActiveTab("Likes")}
          >
            My Likes
          </button>
          
          <div className="ml-auto pb-2 self-end">
            {activeTab === "Lists" && (
               <button
                 onClick={() => setCreateModalOpen(true)}
                 className="hidden sm:flex items-center gap-2 bg-[#6f63ff] hover:bg-[#5a45d1] text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-sm"
               >
                 <Plus size={16} strokeWidth={3} /> Create a List
               </button>
            )}
            {activeTab === "Lists" && (
              <div className="sm:hidden mt-4 col-span-1">
                <button
                  onClick={() => setCreateModalOpen(true)}
                  className="w-full flex justify-center items-center gap-2 bg-[#6f63ff] hover:bg-[#5a45d1] text-white px-5 py-3 rounded-xl text-[15px] font-bold transition-all shadow-sm"
                >
                  <Plus size={18} strokeWidth={2.5} /> Create a List
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Lists Content (Restored to Collage Style) */}
        {activeTab === "Lists" && (
        <>
            {loadingLists ? (
              <div className="grid gap-6 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-gray-200 rounded-[24px] aspect-[4/3] w-full" />
                ))}
              </div>
            ) : (
                <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {/* Create New Card */}
                  <button 
                    onClick={() => setCreateModalOpen(true)}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-gray-200 hover:border-[#6f63ff] transition-all flex flex-col min-h-[250px] cursor-pointer items-center justify-center"
                  >
                     <div className="flex flex-col items-center gap-3 text-[#6f63ff]">
                        <div className="w-14 h-14 rounded-full bg-[#f4f2ff] flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Plus size={32} strokeWidth={2.5} />
                        </div>
                        <span className="font-bold text-[16px]">Create a List</span>
                     </div>
                  </button>

                  {/* Original Layout Card */}
                  {lists.map((list) => (
                    <div 
                      key={list.id} 
                      className="group bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 overflow-hidden cursor-pointer flex flex-col min-h-[250px] transition-all"
                      onClick={() => handleListClick(list.id)}
                    >
                      <div className="p-3 pb-0">
                        <ListThumbnail thumbnails={list.thumbnails} />
                      </div>
                      
                      <div className="p-5 flex-1 flex flex-col justify-between">
                         <div>
                           <h3 className="text-[17px] font-bold text-[#0F172A] truncate group-hover:text-[#6f63ff] transition-colors">{list.name}</h3>
                           <p className="text-[14px] text-[#8895A6] font-medium mt-1">
                             {list.sketchbooks_count} items
                           </p>
                         </div>
                         <div className="mt-4 flex items-center justify-between text-[#8895A6]">
                            {list.is_private ? <Lock size={16} /> : <Globe size={16} />}
                            <span className="text-[12px] font-medium text-gray-400">{list.updated_at}</span>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
            )}
        </>
        )}

        {/* Likes Content */}
        {activeTab === "Likes" && (
          <>
            {loadingLikes ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                {Array.from({ length: 10 }).map((_, i) => <SketchbookCardSkeleton key={i} />)}
              </div>
            ) : likes.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                {likes.map((sb) => (
                  <LibraryCard key={sb.id} sketchbook={sb} onUnsave={handleUnsaveLike} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <SearchIcon size={32} className="text-[#CBD5E1]" />
                </div>
                <h3 className="text-xl font-bold text-[#0F172A] mb-2">No likes yet</h3>
                <p className="text-[#8895A6] max-w-xs mx-auto">Explore the community to find artworks you love.</p>
              </div>
            )}
          </>
        )}

        {/* Recommendations Rails (Image 2 style) */}
        {recommendations.length > 0 && (
          <div className="mt-20 pt-10 border-t border-gray-100">
            <h2 className="text-2xl font-bold text-[#0F172A] mb-1 px-1">Recommended for you</h2>
            <p className="text-[#8895A6] text-sm mb-6 px-1">Based on the art styles and techniques of the sketchbooks you've saved.</p>
            
            <div className="relative group/carousel">
              {/* Carousel Left/Right Floating Arrows */}
              <button 
                onClick={() => handleScroll('left')} 
                className="absolute left-[-20px] top-[40%] -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.15)] flex items-center justify-center text-gray-700 z-10 opacity-0 group-hover/carousel:opacity-100 transition-opacity disabled:opacity-0 hover:scale-110"
              >
                <ChevronLeft size={24} />
              </button>
              
              <button 
                onClick={() => handleScroll('right')} 
                className="absolute right-[-20px] top-[40%] -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.15)] flex items-center justify-center text-gray-700 z-10 opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:scale-110"
              >
                <ChevronRight size={24} />
              </button>

              {/* Carousel Track */}
              <div 
                ref={carouselRef} 
                className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-6 px-1" 
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                 {recommendations.map((sb) => (
                   <div
                     key={sb.id}
                     className="group cursor-pointer min-w-0 snap-start shrink-0 w-[calc(100vw-3rem)] sm:w-[calc(50vw-2rem)] md:w-[calc(33.333vw-2.5rem)] lg:w-[calc(25vw-3rem)] max-w-[280px] flex flex-col transition-transform hover:translate-y-[-2px]"
                     onClick={() => navigate(`/sketchbook/${sb.id}`)}
                   >
                     {/* Square Image Cover, big rounded corners */}
                     <div className="relative overflow-hidden rounded-[24px] mb-3 aspect-square shadow-sm bg-gray-100 border border-black/5">
                       {sb.cover?.image ? (
                         <img src={getImageUrl(sb.cover.image)} alt={sb.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                       ) : (
                         <img src={fallbackImages[sb.id % fallbackImages.length]} alt={sb.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                       )}
                     </div>

                     {/* Details - Title & Icon row, then time below */}
                     <div className="px-1 flex flex-col">
                       <div className="flex items-center justify-between gap-3">
                          <h3 className="text-[18px] font-bold text-[#0F172A] truncate">
                            {sb.title}
                          </h3>
                          <button
                            className="text-[#B3B9C4] hover:text-[#0F172A] transition-colors p-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSaveModalOpenFor(sb.id);
                            }}
                          >
                            <BookmarkPlus size={22} strokeWidth={2} />
                          </button>
                       </div>
                       
                       <p className="text-[#8895A6] text-[14px] mt-0.5">
                         {sb.updated_at}
                       </p>
                     </div>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        )}

      </main>

      <SaveToListModal 
         isOpen={createModalOpen || !!saveModalOpenFor} 
         onClose={() => { setCreateModalOpen(false); setSaveModalOpenFor(null); fetchLists(); }}
         sketchbookId={saveModalOpenFor} 
      />

      <Footer />
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default MyLibrary;
