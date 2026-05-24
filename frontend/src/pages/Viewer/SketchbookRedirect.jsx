import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../../api/axios";
import Header from "../../components/Header";

export default function SketchbookRedirect() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const resolve = async () => {
      try {
        const response = await axiosInstance.get(`/sketchbooks/${id}/resolve`);
        if (cancelled) return;

        if (response.data?.success && response.data.username) {
          navigate(
            `/profile/${response.data.username}/sketchbook/${id}/read`,
            { replace: true },
          );
          return;
        }

        setError("Sketchbook not found.");
      } catch (err) {
        if (!cancelled) {
          setError("Sketchbook not found or unavailable.");
        }
      }
    };

    resolve();

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 pt-28">
        {!error ? (
          <>
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-100 border-t-[#6f63ff]" />
            <p className="text-sm text-gray-400">Opening sketchbook...</p>
          </>
        ) : (
          <>
            <p className="text-sm text-red-500">{error}</p>
            <button
              onClick={() => navigate("/explore")}
              className="rounded-xl bg-[#6f63ff] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5a45d1]"
            >
              Browse Explore
            </button>
          </>
        )}
      </div>
    </div>
  );
}
