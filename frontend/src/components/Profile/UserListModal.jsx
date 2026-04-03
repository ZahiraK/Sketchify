import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import { useNavigate } from "react-router-dom";
import FollowButton from "../UserLanding/FollowButton";

const UserListModal = ({ isOpen, onClose, username, defaultTab = "followers", brand = "#6366F1" }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(`/profile/${username}/${activeTab}`);
        setUsers(res.data.data || []);
      } catch (err) {
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [isOpen, activeTab, username]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1050] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div 
        className="w-full max-w-sm overflow-hidden flex flex-col bg-white shadow-2xl rounded-2xl relative"
        style={{ maxHeight: "80vh" }}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-800 transition-colors z-10"
        >
          <X size={20} />
        </button>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 flex-shrink-0 relative">
          <button
            onClick={() => setActiveTab("followers")}
            className="flex-1 py-4 text-[14px] font-bold text-center transition-colors"
            style={{ 
              color: activeTab === "followers" ? brand : "#8895A6" 
            }}
          >
            Followers
          </button>
          <button
            onClick={() => setActiveTab("following")}
            className="flex-1 py-4 text-[14px] font-bold text-center transition-colors"
            style={{ 
              color: activeTab === "following" ? brand : "#8895A6" 
            }}
          >
            Following
          </button>
          
          <div 
            className="absolute bottom-0 left-0 h-0.5 bg-current transition-transform duration-300 ease-out w-1/2"
            style={{ 
              color: brand, 
              transform: activeTab === "followers" ? "translateX(0%)" : "translateX(100%)" 
            }}
          />
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="animate-spin text-gray-400" size={24} />
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-12 h-64">
              <p className="text-[#0F172A] font-bold mb-1">
                {activeTab === "followers" ? "No Followers Yet" : "Not Following Anyone"}
              </p>
              <p className="text-[#8895A6] text-sm">
                {activeTab === "followers" 
                  ? "When someone follows them, they'll show up here."
                  : "When they follow someone, they'll show up here."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {users.map((user) => (
                <div key={user.id} className="flex items-center justify-between gap-3">
                  <div 
                    className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                    onClick={() => {
                      onClose();
                      navigate(`/profile/${user.username}`);
                    }}
                  >
                    <div className="w-10 h-10 rounded-full border border-gray-100 overflow-hidden flex-shrink-0 bg-gray-50">
                      {user.avatar_url ? (
                        <img 
                          src={getImageUrl(user.avatar_url)} 
                          alt={user.display_name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div 
                          className="w-full h-full flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: brand }}
                        >
                          {user.display_name?.[0]?.toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-[13px] font-bold text-[#0F172A] truncate group-hover:text-[#6f63ff] transition-colors">{user.display_name}</p>
                      <p className="text-[11px] font-medium text-[#8895A6] truncate">@{user.username}</p>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                     <FollowButton 
                        userId={user.id} 
                        initialFollowing={user.is_following}
                        size="sm"
                     />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 99px; }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb { background: #CBD5E1; }
      `}</style>
    </div>
  );
};

export default UserListModal;
