import React, { useState, useEffect } from "react";
import { X, Plus, Check } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";

const SaveToListModal = ({ sketchbookId, isOpen, onClose, startInCreate = false, onSaved }) => {
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newListName, setNewListName] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchLists();
      setShowCreate(startInCreate);
      setNewListName("");
    }
  }, [isOpen, startInCreate, sketchbookId]);

  const fetchLists = async () => {
    try {
      const params = sketchbookId ? { sketchbook_id: sketchbookId } : {};
      const res = await axiosInstance.get("/library-lists", { params });
      setLists(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const notifySaved = () => {
    onSaved?.({ sketchbookId, is_saved: true });
  };

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    setLoading(true);
    try {
      const res = await axiosInstance.post("/library-lists", { name: newListName.trim() });
      const newList = res.data.list;
      setLists([newList, ...lists]);
      setShowCreate(false);
      setNewListName("");

      if (sketchbookId) {
        await axiosInstance.post(`/library-lists/${newList.id}/items`, {
          sketchbook_id: sketchbookId,
        });
        toast.success("Saved to list");
        notifySaved();
        await fetchLists();
      } else {
        toast.success("List created");
      }
      onClose();
    } catch (err) {
      toast.error(sketchbookId ? "Failed to save to list" : "Failed to create list");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToList = async (listId, alreadySaved) => {
    if (!sketchbookId) return;

    if (alreadySaved) {
      toast("Already saved in this list", { icon: "📚" });
      return;
    }

    try {
      await axiosInstance.post(`/library-lists/${listId}/items`, { sketchbook_id: sketchbookId });
      toast.success("Saved to list");
      notifySaved();
      await fetchLists();
      onClose();
    } catch (err) {
      toast.error("Failed to save to list");
    }
  };

  if (!isOpen) return null;

  const createOnly = !sketchbookId;
  const savedCount = lists.filter((list) => list.contains_sketchbook).length;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {showCreate || createOnly ? "Create new list" : "Save to list"}
            </h2>
            {!showCreate && !createOnly && savedCount > 0 && (
              <p className="text-[13px] text-[#6f63ff] font-medium mt-0.5">
                Saved in {savedCount} {savedCount === 1 ? "list" : "lists"}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 -mr-2 text-gray-500 hover:bg-gray-50 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {showCreate || createOnly ? (
          <form onSubmit={handleCreateList} className="p-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">List name</label>
            <input
              type="text"
              autoFocus
              placeholder="e.g. Watercolor inspiration"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition-all"
            />
            <div className="flex justify-end gap-3 mt-6">
              {!createOnly && (
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-5 py-2.5 text-[15px] font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={loading || !newListName.trim()}
                className="px-5 py-2.5 text-[15px] font-semibold text-white bg-[#6f63ff] hover:bg-[#5a45d1] rounded-xl transition-colors disabled:opacity-50"
              >
                {loading ? "Creating..." : createOnly ? "Create list" : "Create & save"}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-3">
            <button
              onClick={() => setShowCreate(true)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors group cursor-pointer"
            >
              <span className="font-[600] text-[17px] text-gray-900">Create a List</span>
              <Plus size={22} className="text-gray-900 group-hover:text-[#6366F1]" />
            </button>

            <div className="h-[1px] bg-gray-100 mx-4 my-2" />

            <div className="max-h-[350px] overflow-y-auto px-1 pb-2 space-y-1">
              {lists.map((list) => {
                const alreadySaved = !!list.contains_sketchbook;
                return (
                  <button
                    key={list.id}
                    onClick={() => handleAddToList(list.id, alreadySaved)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors text-left group ${
                      alreadySaved ? "bg-[#f4f2ff]" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-3">
                      <p className="font-[500] text-[16px] text-gray-800 truncate">{list.name}</p>
                      <p className="text-[13px] text-gray-500 mt-0.5">
                        {alreadySaved ? "Already saved" : `${list.sketchbooks_count} items`}
                      </p>
                    </div>
                    <div
                      className={`w-[22px] h-[22px] border-[1.5px] rounded-[6px] flex items-center justify-center shrink-0 transition-colors ${
                        alreadySaved
                          ? "border-[#6f63ff] bg-[#6f63ff] text-white"
                          : "border-gray-300 bg-white group-hover:border-[#6366F1]"
                      }`}
                    >
                      {alreadySaved && <Check size={14} strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SaveToListModal;
