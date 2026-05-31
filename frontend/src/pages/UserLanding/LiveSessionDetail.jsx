import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Calendar, Bell, Check, ArrowLeft, ExternalLink, Radio } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import YouTubeEmbed from "../../components/Live/YouTubeEmbed";

export default function LiveSessionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isReminded, setIsReminded] = useState(false);

  const fetchSession = useCallback(async () => {
    try {
      const response = await axiosInstance.get(`/live-sessions/${id}`);
      if (response.data?.success) {
        setSession(response.data.data);
        setIsReminded(!!response.data.data?.is_reminded);
        setError(null);
      } else {
        setError(response.data?.message || "Session not found.");
      }
    } catch {
      setError("Session not found or no longer available.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    fetchSession();
  }, [fetchSession]);

  // Poll while scheduled so page updates when session goes live
  useEffect(() => {
    if (!session || session.status !== "scheduled") return undefined;
    const interval = setInterval(fetchSession, 30000);
    return () => clearInterval(interval);
  }, [session?.status, fetchSession]);

  const handleNotify = async () => {
    try {
      const res = await axiosInstance.post(`/live-sessions/${id}/notify`);
      if (res.data.action === "added") {
        setIsReminded(true);
        toast.success(t("live.notify_success", "Reminder set successfully!"));
      } else {
        setIsReminded(false);
        toast.success(t("live.notify_removed", "Reminder removed."));
      }
    } catch {
      toast.error(t("live.notify_failed", "Could not process reminder"));
    }
  };

  const scheduledLabel = session?.scheduled_at
    ? `${new Date(session.scheduled_at).toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
      })} at ${new Date(session.scheduled_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : null;

  const isLive = session?.status === "live";
  const thumb =
    getImageUrl(session?.image) ||
    "https://images.unsplash.com/photo-1545641203-7d072a14e3b2?auto=format&fit=crop&q=80&w=1200";

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 w-full">
        <button
          onClick={() => navigate("/live-sessions")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#6f63ff]"
        >
          <ArrowLeft size={16} />
          {t("live.back_to_sessions", "Back to Live Sessions")}
        </button>

        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-100 border-t-[#6f63ff]" />
            <p className="text-sm text-gray-400">{t("live.loading", "Loading session...")}</p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-100 bg-white py-16 text-center">
            <p className="text-sm text-red-500 mb-4">{error}</p>
            <button
              onClick={() => navigate("/live-sessions")}
              className="rounded-xl bg-[#6f63ff] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5a45d1]"
            >
              {t("live.view_all", "View all sessions")}
            </button>
          </div>
        )}

        {!loading && session && (
          <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.08)] border border-gray-100">
            <div className="relative">
              {isLive && session.youtube_embed_url ? (
                <YouTubeEmbed embedUrl={session.youtube_embed_url} title={session.title} />
              ) : (
                <div className="aspect-video relative">
                  <img src={thumb} alt={session.title} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>
              )}

              <div
                className={`absolute top-4 left-4 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-1.5 ${
                  isLive ? "bg-red-500 animate-pulse" : "bg-[#6f63ff]"
                }`}
              >
                {isLive && <Radio size={10} />}
                {isLive ? t("live.live_now", "Live Now") : t("live.scheduled", "Scheduled")}
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{session.title}</h1>

              <div className="flex items-center gap-3 mb-5">
                <img
                  src={
                    getImageUrl(session.artist_avatar) ||
                    `https://ui-avatars.com/api/?name=${session.artist}&background=6f63ff&color=fff&rounded=true`
                  }
                  alt={session.artist}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <button
                    onClick={() =>
                      session.artist_username && navigate(`/profile/${session.artist_username}`)
                    }
                    className="text-sm font-semibold text-gray-900 hover:text-[#6f63ff]"
                  >
                    {session.artist}
                  </button>
                  <p className="text-xs text-gray-400">{t("live.host", "Session host")}</p>
                </div>
              </div>

              <p className="text-sm text-gray-500 leading-relaxed mb-6">
                {session.message ||
                  t(
                    "live.scheduled_message",
                    "Join to discover new techniques and ask your questions live."
                  )}
              </p>

              {scheduledLabel && !isLive && (
                <div className="inline-flex items-center gap-2 rounded-xl bg-[#f4f2ff] px-4 py-2 text-[#6f63ff] mb-6">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm font-semibold">{scheduledLabel}</span>
                </div>
              )}

              {isLive && !session.youtube_embed_url && (
                <div className="rounded-xl bg-amber-50 border border-amber-100 px-4 py-3 text-sm text-amber-800 mb-6">
                  {t("live.waiting_stream", "The artist is setting up the stream. Check back in a moment.")}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                {session.status === "scheduled" && (
                  <button
                    onClick={handleNotify}
                    className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-all ${
                      isReminded
                        ? "bg-green-500 text-white shadow-lg shadow-green-500/20"
                        : "bg-[#6f63ff] text-white hover:bg-[#5a45d1]"
                    }`}
                  >
                    {isReminded ? (
                      <>
                        <Check className="h-4 w-4" />
                        {t("live.reminder_set", "Reminder Set")}
                      </>
                    ) : (
                      <>
                        <Bell className="h-4 w-4" />
                        {t("live.remind_me", "Remind Me")}
                      </>
                    )}
                  </button>
                )}

                {session.stream_url && (
                  <a
                    href={session.stream_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {t("live.open_youtube", "Open on YouTube")}
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
