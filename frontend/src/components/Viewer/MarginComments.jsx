import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Send, Trash2, Flag, ChevronLeft, ChevronUp, MessageCircle } from "lucide-react";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";

const fmt = (url) => {
  if (!url) return url;
  if (url.startsWith("http://localhost")) {
    return url.replace("http://localhost:8000", "http://127.0.0.1:8000").replace("http://localhost", "http://127.0.0.1:8000");
  }
  if (url.startsWith("http")) return url;
  if (url.startsWith("/storage/")) return `http://127.0.0.1:8000${url}`;
  return `http://127.0.0.1:8000/storage/${url}`;
};

function CommentActions({ comment, authUser, artist, onLike, onDelete, onReport, reported, liking }) {
  const isAuthor = authUser?.username === comment.user?.username;
  const isOwner = authUser?.username === artist?.username;
  const canDelete = isAuthor || isOwner;
  const canReport = authUser && !isAuthor && !isOwner;
  const isReported = reported.has(comment.id);

  return (
    <div className="flex items-center gap-2 mt-2">
      <button
        type="button"
        onClick={() => onLike(comment.id)}
        disabled={!authUser || liking.has(comment.id)}
        title={authUser ? (comment.liked_by_me ? "Unlike" : "Like") : "Sign in to like"}
        className="flex items-center gap-1 text-[11px] font-semibold transition-all disabled:opacity-45"
        style={{ color: comment.liked_by_me ? "#E11D48" : "#94A3B8" }}
      >
        <Heart size={12} fill={comment.liked_by_me ? "currentColor" : "none"} />
        {(comment.likes ?? 0) > 0 ? comment.likes : "Like"}
      </button>

      {canReport && (
        <button
          type="button"
          onClick={() => onReport(comment.id)}
          disabled={isReported}
          className="flex items-center gap-1 text-[11px] font-semibold transition-all disabled:opacity-60"
          style={{ color: isReported ? "#F59E0B" : "#CBD5E1" }}
        >
          <Flag size={11} />
          {isReported ? "Reported" : "Report"}
        </button>
      )}

      {canDelete && (
        <button
          type="button"
          onClick={() => onDelete(comment.id)}
          className="ml-auto flex items-center gap-1 text-[11px] font-semibold text-[#CBD5E1] hover:text-red-400 transition-colors"
        >
          <Trash2 size={11} />
          Delete
        </button>
      )}
    </div>
  );
}

function CommentCard({ comment, brand, authUser, artist, onDelete, onLike, onReport, reported, liking }) {
  const name = comment.user?.display_name || comment.user?.username || "?";
  const isAuthor = authUser?.username === comment.user?.username;

  return (
    <div
      className="rounded-xl border p-3 shadow-md"
      style={{
        background: "#fff",
        borderColor: isAuthor ? `${brand}40` : "#E2E8F0",
        boxShadow: "0 4px 18px rgba(15,23,42,0.1)",
      }}
    >
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
          {comment.user?.avatar_url ? (
            <img src={fmt(comment.user.avatar_url)} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold" style={{ backgroundColor: brand }}>
              {name[0]?.toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[12px] font-bold text-[#0F172A] truncate">
              {name}
              {isAuthor && <span className="ml-1 text-[10px] font-semibold uppercase" style={{ color: brand }}>you</span>}
            </p>
            {comment.created_at && (
              <span className="text-[10px] text-[#94A3B8] flex-shrink-0">{comment.created_at}</span>
            )}
          </div>
          <p className="text-[13px] text-[#475569] leading-relaxed mt-1 break-words">{comment.body}</p>
          <CommentActions
            comment={comment}
            authUser={authUser}
            artist={artist}
            onLike={onLike}
            onDelete={onDelete}
            onReport={onReport}
            reported={reported}
            liking={liking}
          />
        </div>
      </div>
    </div>
  );
}

export default function MarginComments({
  username,
  sketchbookId,
  artist,
  brand,
  authUser,
  allowComments,
  isMobile,
  bookHeight,
}) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [liking, setLiking] = useState(new Set());
  const [reported, setReported] = useState(new Set());
  const [collapsed, setCollapsed] = useState(false);
  const [mobileListOpen, setMobileListOpen] = useState(true);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get(`/profile/${username}/sketchbooks/${sketchbookId}/comments`)
      .then((r) => {
        const list = r.data.data ?? [];
        setComments(list);
        setCollapsed(list.length === 0);
        setMobileListOpen(list.length > 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [username, sketchbookId]);

  const submit = async (e) => {
    e?.preventDefault();
    if (!body.trim() || !authUser) return;
    setSubmitting(true);
    try {
      const r = await axiosInstance.post(`/profile/${username}/sketchbooks/${sketchbookId}/comments`, { body });
      const newComment = r.data;
      setComments((p) => [newComment, ...p]);
      setBody("");
      setCollapsed(false);
      setMobileListOpen(true);
      toast.success("Comment posted", { icon: "💬" });
    } catch {
      toast.error("Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (cid) => {
    try {
      await axiosInstance.delete(`/profile/${username}/sketchbooks/${sketchbookId}/comments/${cid}`);
      setComments((p) => p.filter((c) => c.id !== cid));
      toast.success("Comment removed");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const likeComment = async (cid) => {
    if (!authUser) {
      toast.error("Sign in to like comments");
      return;
    }
    if (liking.has(cid)) return;

    const prev = comments.find((c) => c.id === cid);
    if (!prev) return;

    setLiking((prev) => new Set([...prev, cid]));
    setComments((prevComments) =>
      prevComments.map((c) =>
        c.id !== cid
          ? c
          : {
              ...c,
              liked_by_me: !c.liked_by_me,
              likes: Math.max(0, (c.likes ?? 0) + (c.liked_by_me ? -1 : 1)),
            }
      )
    );

    try {
      const r = await axiosInstance.post(`/profile/${username}/sketchbooks/${sketchbookId}/comments/${cid}/like`);
      setComments((prevComments) =>
        prevComments.map((c) => (c.id !== cid ? c : { ...c, likes: r.data.likes, liked_by_me: r.data.liked_by_me }))
      );
    } catch {
      setComments((prevComments) =>
        prevComments.map((c) =>
          c.id !== cid ? c : { ...c, liked_by_me: prev.liked_by_me, likes: prev.likes }
        )
      );
      toast.error("Could not like comment");
    } finally {
      setLiking((prev) => { const s = new Set(prev); s.delete(cid); return s; });
    }
  };

  const reportComment = async (cid) => {
    if (reported.has(cid)) return;
    try {
      await axiosInstance.post(`/profile/${username}/sketchbooks/${sketchbookId}/comments/${cid}/report`);
      setReported((prev) => new Set([...prev, cid]));
      toast.success("Comment reported — our team will review it", { duration: 3000 });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not report comment");
    }
  };

  if (!allowComments) return null;

  const composeForm = authUser ? (
    <form onSubmit={submit} className="flex items-end gap-2">
      <textarea
        ref={inputRef}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }}
        placeholder="Write a comment…"
        maxLength={500}
        rows={2}
        className="flex-1 bg-transparent border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder-[#94A3B8] outline-none resize-none px-3 py-2 text-[13px] min-w-0 focus:border-[#94A3B8]"
        style={{ caretColor: brand }}
      />
      <button
        type="submit"
        disabled={submitting || !body.trim()}
        className="w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0 disabled:opacity-40"
        style={{ backgroundColor: brand }}
      >
        <Send size={15} />
      </button>
    </form>
  ) : (
    <p className="text-center text-[12px] text-[#8895A6] py-2">
      <button type="button" onClick={() => navigate("/auth")} className="font-semibold" style={{ color: brand }}>Sign in</button> to comment
    </p>
  );

  const commentList = comments.map((c) => (
    <CommentCard
      key={c.id}
      comment={c}
      brand={brand}
      authUser={authUser}
      artist={artist}
      onDelete={remove}
      onLike={likeComment}
      onReport={reportComment}
      reported={reported}
      liking={liking}
    />
  ));

  if (isMobile) {
    return (
      <>
        {comments.length > 0 && (
          <button
            type="button"
            onClick={() => setMobileListOpen((o) => !o)}
            className="fixed left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold pointer-events-auto border bg-white/95 shadow-lg"
            style={{ bottom: mobileListOpen ? "calc(45vh + 88px)" : 88, color: brand, borderColor: `${brand}30` }}
          >
            <MessageCircle size={13} />
            {comments.length} {comments.length === 1 ? "comment" : "comments"}
            {mobileListOpen ? <ChevronUp size={13} /> : <ChevronLeft size={13} className="rotate-[-90deg]" />}
          </button>
        )}

        {comments.length > 0 && mobileListOpen && (
          <div className="reader-comments-scroll fixed inset-x-0 bottom-0 z-40 max-h-[45vh] rounded-t-2xl bg-white border-t p-4 shadow-2xl pointer-events-auto">
            <div className="space-y-2">
              {commentList}
            </div>
          </div>
        )}

        <div className="fixed inset-x-4 z-50 bottom-24 pointer-events-auto">
          {composeForm}
        </div>
      </>
    );
  }

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="absolute right-full mr-3 hidden lg:flex flex-col items-center gap-1 px-2 py-3 rounded-xl pointer-events-auto border bg-white/95 shadow-md transition-all hover:shadow-lg"
        style={{ top: 56, borderColor: `${brand}25`, color: brand }}
        title="Show comments"
      >
        <MessageCircle size={16} />
        {comments.length > 0 && (
          <span className="text-[10px] font-bold">{comments.length > 9 ? "9+" : comments.length}</span>
        )}
      </button>
    );
  }

  return (
    <div
      className="absolute right-full mr-5 hidden lg:flex flex-col w-[252px] gap-3 pointer-events-auto z-50 min-h-0"
      style={{ top: 56, height: Math.max(200, (bookHeight || 560) - 56) }}
    >
      <div className="flex items-center justify-between px-1 flex-shrink-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#8895A6]">
          Comments{comments.length > 0 ? ` · ${comments.length}` : ""}
        </p>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#475569] hover:bg-white/80 transition-colors"
          title="Hide comments"
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      <div className="reader-comments-scroll flex-1 flex flex-col gap-3 min-h-0 pr-0.5">
        {loading && (
          <p className="text-[12px] text-[#64748B] font-medium px-1">Loading comments…</p>
        )}

        {!loading && comments.length === 0 && (
          <p className="text-[12px] text-[#64748B] font-medium leading-relaxed px-1">No comments yet — be the first.</p>
        )}

        {!loading && commentList}
      </div>

      <div className="flex-shrink-0 pt-1 border-t border-white/40">
        {composeForm}
      </div>
    </div>
  );
}
