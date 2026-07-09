import { type NavigateFunction } from "react-router-dom";
import { type Notification } from "../types/notification.types";

export function handleNotificationNavigation(
  notification: Notification,
  navigate: NavigateFunction,
) {
  switch (notification.type) {
    case "WELCOME":
      navigate("/app/feed");
      break;

    case "POST_PUBLISHED":
      navigate("/app/my-content");
      break;

    case "POST_DELETION_BYADMIN":
      navigate("/app/my-content");
      break;

    case "COMMENT_EVENT":
      if (notification.reference_id) {
        navigate(`/app/posts/${notification.reference_id}`);
      } else {
        navigate("/app/notifications");
      }
      break;

    case "LIKE_EVENT":
      if (notification.reference_id) {
        navigate(`/app/posts/${notification.reference_id}`);
      } else {
        navigate("/app/notifications");
      }
      break;

    default:
      navigate("/app/notifications");
  }
}
