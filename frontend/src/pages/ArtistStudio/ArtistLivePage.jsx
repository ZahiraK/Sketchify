import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Radio, Calendar, Plus, Copy, ExternalLink, Play, Square, Trash2,
  Loader2, X, Link as LinkIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axios";
import { isValidYouTubeUrl } from "../../utils/youtube";

const STATUS_STYLE = {
  live: "bg-red-50 text-red-600",
  scheduled: "bg-indigo-50 text-indigo-600",
  ended: "bg-gray-100 text-gray-500",
};

export default function ArtistLivePage({ brand = "#6366F1" }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [acting, setActing] = useState(null);
  const [form, setForm] = useState({
    title: "",
    message: "",
    stream_url: "",
    scheduled_at: "",
  });

  const fetchSessions = useCallback(async () => {
    try {
      const res = await axiosInstance.get("/artist/live-sessions");
      setSessions(res.data?.data ?? []);
    } catch {
      toast.error(t("live.artist.load_failed", "Could not load your live sessions"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const openCreate = () => {
    setEditing(null);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setMinutes(0, 0, 0);
    setForm({
      title: "",
      message: "",
      stream_url: "",
      scheduled_at: tomorrow.toISOString().slice(0, 16),
    });
    setModalOpen(true);
  };

  const openEdit = (session) => {
    setEditing(session);
    setForm({
      title: session.title,
      message: session.message || "",
      stream_url: session.stream_url || "",
      scheduled_at: session.scheduled_at
        ? new Date(session.scheduled_at).toISOString().slice(0, 16)
        : "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error(t("live.artist.title_required", "Title is required"));
    if (!form.scheduled_at) return toast.error(t("live.artist.schedule_required", "Pick a date and time"));
    if (form.stream_url && !isValidYouTubeUrl(form.stream_url)) {
      return toast.error(t("live.artist.invalid_youtube", "Enter a valid YouTube URL"));
    }

    setActing("save");
    try {
      const payload = {
        title: form.title.trim(),
        message: form.message.trim() || null,
        stream_url: form.stream_url.trim() || null,
        scheduled_at: new Date(form.scheduled_at).toISOString(),
      };

      if (editing) {
        await axiosInstance.put(`/artist/live-sessions/${editing.id}`, payload);
        toast.success(t("live.artist.updated", "Session updated"));
      } else {
        await axiosInstance.post("/artist/live-sessions", payload);
        toast.success(t("live.artist.scheduled", "Session scheduled"));
      }
      setModalOpen(false);
      fetchSessions();
    } catch (err) {
      toast.error(err.response?.data?.message || t("live.artist.save_failed", "Could not save session"));
    } finally {
      setActing(null);
    }
  };

  const handleStart = async (session) => {
    let streamUrl = session.stream_url;
    if (!streamUrl || !isValidYouTubeUrl(streamUrl)) {
      streamUrl = window.prompt(
        t("live.artist.youtube_prompt", "Paste your YouTube live URL:"),
        streamUrl || "https://youtube.com/watch?v="
      );
      if (!streamUrl) return;
    }
    if (!isValidYouTubeUrl(streamUrl)) {
      return toast.error(t("live.artist.invalid_youtube", "Enter a valid YouTube URL"));
    }

    setActing(`start-${session.id}`);
    try {
      await axiosInstance.post(`/artist/live-sessions/${session.id}/start`, { stream_url: streamUrl });
      toast.success(t("live.artist.now_live", "You are live!"));
      fetchSessions();
    } catch (err) {
      toast.error(err.response?.data?.message || t("live.artist.start_failed", "Could not go live"));
    } finally {
      setActing(null);
    }
  };

  const handleEnd = async (session) => {
    if (!window.confirm(t("live.artist.end_confirm", "End this live session?"))) return;
    setActing(`end-${session.id}`);
    try {
      await axiosInstance.post(`/artist/live-sessions/${session.id}/end`);
      toast.success(t("live.artist.ended", "Session ended"));
      fetchSessions();
    } catch (err) {
      toast.error(err.response?.data?.message || t("live.artist.end_failed", "Could not end session"));
    } finally {
      setActing(null);
    }
  };

  const handleCancel = async (session) => {
    if (!window.confirm(t("live.artist.cancel_confirm", "Cancel this scheduled session?"))) return;
    setActing(`del-${session.id}`);
    try {
      await axiosInstance.delete(`/artist/live-sessions/${session.id}`);
      toast.success(t("live.artist.cancelled", "Session cancelled"));
      fetchSessions();
    } catch (err) {
      toast.error(err.response?.data?.message || t("live.artist.cancel_failed", "Could not cancel"));
    } finally {
      setActing(null);
    }
  };

  const copyLink = (session) => {
    const url = session.share_url || `${window.location.origin}/live/${session.id}`;
    navigator.clipboard.writeText(url)
      .then(() => toast.success(t("live.share_success", "Link copied!")))
      .catch(() => toast.error(t("live.share_failed", "Could not copy link")));
  };

  const fmtDate = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const liveCount = sessions.filter((s) => s.status === "live").length;
  const scheduledCount = sessions.filter((s) => s.status === "scheduled").length;

  return (
    <main className="flex-1 p-4 md:p-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-[22px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">
              {t("live.artist.title", "Live Sessions")}
            </h1>
            <p className="text-[#8895A6] text-[13px] font-medium mt-1">
              {t("live.artist.subtitle", "Schedule YouTube live drawing sessions and share them with your audience.")}
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-md"
            style={{ backgroundColor: brand }}
          >
            <Plus size={16} />
            {t("live.artist.schedule_new", "Schedule session")}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
              {t("live.live_now", "Live Now")}
            </p>
            <p className="text-3xl font-black text-red-500">{liveCount}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
              {t("live.scheduled", "Scheduled")}
            </p>
            <p className="text-3xl font-black" style={{ color: brand }}>{scheduledCount}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#f4f2ff] border border-indigo-100 p-4 mb-8 text-sm text-indigo-900 leading-relaxed">
          <p className="font-semibold mb-1">{t("live.artist.how_title", "How it works")}</p>
          <ol className="list-decimal list-inside space-y-1 text-indigo-800/90 text-[13px]">
            <li>{t("live.artist.step1", "Start a live stream on YouTube (or schedule one there first).")}</li>
            <li>{t("live.artist.step2", "Schedule a session here and paste your YouTube live link.")}</li>
            <li>{t("live.artist.step3", "Click Go Live when ready — fans watch the embed on Sketchify.")}</li>
          </ol>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-gray-300" size={32} />
          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
            <Radio className="mx-auto mb-3 text-gray-300" size={40} />
            <p className="text-gray-500 text-sm mb-4">{t("live.artist.empty", "No live sessions yet.")}</p>
            <button
              type="button"
              onClick={openCreate}
              className="text-sm font-bold text-white px-5 py-2 rounded-xl"
              style={{ backgroundColor: brand }}
            >
              {t("live.artist.schedule_first", "Schedule your first session")}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-bold text-gray-900 truncate">{session.title}</h3>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_STYLE[session.status] || STATUS_STYLE.ended}`}>
                      {session.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 flex items-center gap-1.5 mb-1">
                    <Calendar size={12} />
                    {fmtDate(session.scheduled_at)}
                  </p>
                  {session.stream_url && (
                    <p className="text-[11px] text-gray-400 truncate flex items-center gap-1">
                      <LinkIcon size={11} />
                      {session.stream_url}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {session.status === "scheduled" && (
                    <>
                      <button
                        type="button"
                        disabled={!!acting}
                        onClick={() => handleStart(session)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-red-500 hover:bg-red-600 disabled:opacity-50"
                      >
                        {acting === `start-${session.id}` ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
                        {t("live.artist.go_live", "Go Live")}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(session)}
                        className="px-3 py-2 rounded-xl text-xs font-bold border border-gray-200 text-gray-600 hover:bg-gray-50"
                      >
                        {t("live.artist.edit", "Edit")}
                      </button>
                      <button
                        type="button"
                        disabled={!!acting}
                        onClick={() => handleCancel(session)}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                  {session.status === "live" && (
                    <>
                      <button
                        type="button"
                        onClick={() => navigate(`/live/${session.id}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-red-500"
                      >
                        <ExternalLink size={14} />
                        {t("live.watch", "Watch")}
                      </button>
                      <button
                        type="button"
                        disabled={!!acting}
                        onClick={() => handleEnd(session)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        {acting === `end-${session.id}` ? <Loader2 size={14} className="animate-spin" /> : <Square size={14} />}
                        {t("live.artist.end_live", "End Live")}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => copyLink(session)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-gray-200 text-gray-600 hover:bg-gray-50"
                  >
                    <Copy size={14} />
                    {t("live.artist.copy_link", "Copy link")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">
                {editing
                  ? t("live.artist.edit_session", "Edit session")
                  : t("live.artist.new_session", "Schedule live session")}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 rounded-lg hover:bg-gray-100">
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
                  {t("live.artist.field_title", "Title")}
                </label>
                <input
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  placeholder={t("live.artist.title_placeholder", "e.g. Watercolor landscape demo")}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
                  {t("live.artist.field_message", "Description")}
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 resize-none"
                  placeholder={t("live.artist.message_placeholder", "What will you cover in this session?")}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
                  {t("live.artist.field_schedule", "Date & time")}
                </label>
                <input
                  type="datetime-local"
                  value={form.scheduled_at}
                  onChange={(e) => setForm((p) => ({ ...p, scheduled_at: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wide">
                  {t("live.artist.field_youtube", "YouTube URL")}
                  <span className="text-gray-300 font-normal normal-case ml-1">
                    ({t("live.artist.optional", "optional now, required to go live")})
                  </span>
                </label>
                <input
                  value={form.stream_url}
                  onChange={(e) => setForm((p) => ({ ...p, stream_url: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold border border-gray-200 text-gray-600"
                >
                  {t("common.cancel", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={acting === "save"}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
                  style={{ backgroundColor: brand }}
                >
                  {acting === "save" ? t("common.saving", "Saving…") : t("common.save", "Save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
