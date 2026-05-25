/**
 * Navigate to a sketchbook reader using profile URL when possible,
 * otherwise fall back to the /sketchbook/:id resolver route.
 */
export function navigateToSketchbook(navigate, sketchbook) {
  const id = sketchbook?.sketchbook_id ?? sketchbook?.id;
  if (!id) return;

  const username =
    sketchbook?.artist_username ??
    sketchbook?.user?.username ??
    sketchbook?.username;

  if (username) {
    navigate(`/profile/${username}/sketchbook/${id}/read`);
    return;
  }

  navigate(`/sketchbook/${id}`);
}
