/**
 * Shared notification display + navigation helpers.
 */
export function getNotificationMessage(notification) {
  if (notification?.subtitle) return notification.subtitle;
  if (notification?.message) return notification.message;
  if (notification?.title) return notification.title;

  const { type, data = {} } = notification ?? {};
  const fromUser = data.from_user || "Someone";

  const messages = {
    new_follower: `${fromUser} started following you`,
    follow: `${fromUser} started following you`,
    sketchbook_like: `${fromUser} liked your sketchbook`,
    like: `${fromUser} liked your sketchbook`,
    new_message: data.is_reply
      ? `${fromUser} replied to your comment`
      : `${fromUser} sent you a message`,
    comment: `${fromUser} commented on your sketchbook`,
    reply: `${fromUser} replied to your comment`,
    live_start: `${fromUser} is live now`,
    live: `${fromUser} is live now`,
    sale_success: data.sketchbook_title
      ? `${data.buyer_name || "Someone"} bought "${data.sketchbook_title}"`
      : "You made a new sale",
    system_alert: data.message || "You have a new notification",
  };

  return messages[type] || "New notification";
}

export function navigateFromNotification(navigate, notification) {
  if (!notification) return;

  const { url, type, data = {} } = notification;

  if (url) {
    navigate(url);
    return;
  }

  if (type === "new_follower" || type === "follow") {
    if (data.follower_username) {
      navigate(`/profile/${data.follower_username}`);
      return;
    }
    if (data.from_user_id) {
      navigate(`/profile/${data.from_user_id}`);
    }
    return;
  }

  const sketchbookId = data.sketchbook_id;
  const username = data.artist_username || data.username;

  if (sketchbookId && username) {
    navigate(`/profile/${username}/sketchbook/${sketchbookId}/read`);
    return;
  }

  if (sketchbookId) {
    navigate(`/sketchbook/${sketchbookId}`);
    return;
  }

  const liveId = data.live_session_id;
  if (liveId || type === "live_start" || type === "live") {
    navigate(liveId ? `/live/${liveId}` : "/live-sessions");
    return;
  }

  if (type === "new_message") {
    navigate("/chat");
    return;
  }

  if (type === "sale_success") {
    navigate("/artist/sales");
  }
}
