import axiosInstance from "../api/axios";
import toast from "react-hot-toast";

/**
 * Navigate to the 3D sketchbook reader, resolving username when needed
 * and passing resume page state from continue/history cards.
 */
export async function navigateToSketchbook(navigate, sketchbook) {
  const id = sketchbook?.sketchbook_id ?? sketchbook?.id;
  if (!id) return;

  let username =
    sketchbook?.artist_username ??
    sketchbook?.user?.username ??
    sketchbook?.username;

  if (!username) {
    try {
      const res = await axiosInstance.get(`/sketchbooks/${id}/resolve`);
      if (res.data?.success && res.data.username) {
        username = res.data.username;
      }
    } catch {
      // fall through to error toast below
    }
  }

  if (!username) {
    toast.error("Could not open this sketchbook.");
    return;
  }

  navigate(`/profile/${username}/sketchbook/${id}/read`, {
    state: {
      last_page_id: sketchbook?.last_page_id ?? null,
    },
  });
}

/** Map a page index to desktop spread index (matches SketchbookViewer spreads). */
export function pageIndexToSpread(pageIndex) {
  if (pageIndex <= 0) return 0;
  return Math.ceil(pageIndex / 2);
}
