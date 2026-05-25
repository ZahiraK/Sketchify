import axiosInstance from "../api/axios";

export async function fetchSketchbookSavedStatus(sketchbookId) {
  const res = await axiosInstance.get("/library-lists/saved-status", {
    params: { sketchbook_id: sketchbookId },
  });
  return res.data;
}

/** Unlike and remove from all custom lists. */
export async function unsaveSketchbook(sketchbookId) {
  const status = await fetchSketchbookSavedStatus(sketchbookId);

  if (status.is_liked) {
    await axiosInstance.post(`/sketchbooks/${sketchbookId}/like`);
  }

  for (const listId of status.list_ids || []) {
    await axiosInstance.delete(`/library-lists/${listId}/items/${sketchbookId}`);
  }

  return status;
}
