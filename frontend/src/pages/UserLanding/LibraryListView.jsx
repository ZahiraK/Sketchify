import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, LayoutGrid, List as ListIcon, Lock, Globe } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import LibraryCard from "../../components/UserLanding/LibraryCard";
import SketchbookCardSkeleton from "../../components/ArtistStudio/SketchbookCardSkeleton";

const LibraryListView = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listDetails, setListDetails] = useState(null);
  const [sketchbooks, setSketchbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("grid");

  useEffect(() => {
    fetchListDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchListDetails = async () => {
    try {
      const res = await axiosInstance.get(`/library-lists/${id}`);
      setListDetails(res.data.list);
      setSketchbooks(res.data.sketchbooks.data);
    } catch (err) {
      toast.error("Failed to load list");
      navigate("/library");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (sketchbookId) => {
    try {
      await axiosInstance.delete(`/library-lists/${id}/items/${sketchbookId}`);
      setSketchbooks(prev => prev.filter(s => s.id !== sketchbookId));
      toast.success("Removed from list");
    } catch (err) {
      toast.error("Failed to remove item");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-poppins flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pt-24 pb-10">
        
        {/* Top Navbar Back */}
        <button
          onClick={() => navigate("/library")}
          className="flex items-center gap-2 text-[13px] font-semibold text-[#8895A6] hover:text-[#0F172A] transition-colors mb-6"
        >
          <ChevronLeft size={16} />
          Back to Library
        </button>

        {loading ? (
          <div>
             <div className="h-8 w-48 bg-gray-200 animate-pulse rounded mb-8" />
             <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
               {Array.from({ length: 5 }).map((_, i) => <SketchbookCardSkeleton key={i} />)}
             </div>
          </div>
        ) : (
          <>
            {/* Header / Info */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-2">
                  {listDetails?.name}
                </h1>
                <div className="flex items-center gap-2 text-sm text-[#8895A6] font-medium">
                  {listDetails?.is_private ? (
                    <><Lock size={14} /> Private List</>
                  ) : (
                    <><Globe size={14} /> Public List</>
                  )}
                  <span>•</span>
                  <span>{sketchbooks.length} items</span>
                </div>
              </div>

              {/* View Toggles */}
              <div className="hidden md:flex items-center border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                <button 
                  onClick={() => setView("grid")}
                  className={`p-2 transition-colors ${view === "grid" ? "bg-gray-100 text-[#6366F1]" : "text-[#8895A6] hover:bg-gray-50"}`}
                >
                  <LayoutGrid size={16} />
                </button>
                <button 
                  onClick={() => setView("list")}
                  className={`p-2 transition-colors ${view === "list" ? "bg-gray-100 text-[#6366F1]" : "text-[#8895A6] hover:bg-gray-50"}`}
                >
                  <ListIcon size={16} />
                </button>
              </div>
            </div>

            <div className="h-[1px] bg-gray-200 w-full mb-8" />

            {/* Grid */}
            {sketchbooks.length > 0 ? (
              <div className={view === "grid" 
                ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8" 
                : "flex flex-col gap-4"
              }>
                {sketchbooks.map((sb) => (
                  <LibraryCard key={sb.id} sketchbook={sb} onUnsave={handleRemove} overrideUnsaveLabel="Remove from list" />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-white shadow-md border border-gray-100 rounded-2xl flex items-center justify-center mb-4">
                   <ListIcon size={30} className="text-[#CBD5E1]" />
                </div>
                <h3 className="text-xl font-bold text-[#0F172A] mb-2">This list is empty</h3>
                <p className="text-[#8895A6]">Save sketchbooks to this list to easily access them later.</p>
              </div>
            )}
          </>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default LibraryListView;
