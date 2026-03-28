import React, { useEffect, useRef } from "react";
import { Trash2, X, AlertTriangle } from "lucide-react";

/**
 * Premium delete confirmation modal.
 *
 * Props:
 *   sketchbook  — the sketchbook object being deleted (must have .title)
 *   onConfirm   — async/sync callback when user confirms delete
 *   onClose     — callback to close the modal (cancel)
 *   loading     — boolean — shows spinner on confirm button while deleting
 */
const DeleteConfirmModal = ({ sketchbook, onConfirm, onClose, loading = false }) => {
  const cancelRef = useRef(null);

  // Focus the cancel button on mount for keyboard accessibility
  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [loading, onClose]);

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[80] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
      onClick={() => { if (!loading) onClose(); }}
    >
      <div
        className="modal-card bg-white rounded-2xl w-full max-w-sm overflow-hidden"
        style={{
          boxShadow: "0 32px 80px rgba(0,0,0,0.35), 0 8px 24px rgba(0,0,0,0.15)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-0 gap-4">
          {/* Warning icon */}
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "#FEF2F2" }}
          >
            <AlertTriangle size={22} style={{ color: "#EF4444" }} />
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            disabled={loading}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all flex-shrink-0 -mt-1 -mr-2"
            aria-label="Cancel"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4">
          <h2
            className="font-bold text-gray-900 mb-1.5"
            style={{ fontSize: "17px", lineHeight: 1.3 }}
          >
            Delete sketchbook?
          </h2>
          <p className="text-gray-500" style={{ fontSize: "13px", lineHeight: 1.6 }}>
            <span className="font-semibold text-gray-800">"{sketchbook?.title}"</span> and all
            its pages will be permanently deleted. This action{" "}
            <span className="font-semibold text-red-500">cannot be undone</span>.
          </p>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 mx-6" />

        {/* Actions */}
        <div className="flex gap-3 px-6 py-5">
          {/* Cancel */}
          <button
            ref={cancelRef}
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold text-[13px] hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-50"
          >
            Keep It
          </button>

          {/* Delete */}
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-white font-bold text-[13px] flex items-center justify-center gap-2 transition-all disabled:opacity-70"
            style={{
              backgroundColor: loading ? "#FCA5A5" : "#EF4444",
              boxShadow: loading ? "none" : "0 4px 14px rgba(239,68,68,0.4)",
            }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = "#DC2626"; }}
            onMouseLeave={(e) => { if (!loading) e.currentTarget.style.backgroundColor = "#EF4444"; }}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Deleting…
              </>
            ) : (
              <>
                <Trash2 size={13} />
                Yes, Delete
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
