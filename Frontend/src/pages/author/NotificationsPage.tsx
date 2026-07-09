import {
  Box,
  Card,
  CardContent,
  Button,
  IconButton,
  alpha,
} from "@mui/material";
import {
  Notifications as NotificationsIcon,
  MarkEmailRead,
  DeleteOutlined,
} from "@mui/icons-material";
import { formatDistanceToNow } from "date-fns";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../context/NotificationContext";
import { handleNotificationNavigation } from "../../services/notificationNavigation";
import PageHeader from "../../components/ui/PageHeader";
import PageIntro from "../../components/ui/PageIntro";
import EmptyState from "../../components/ui/EmptyState";

export default function NotificationsPage() {
  const navigate = useNavigate();
  // Destructured deleteNotification from context
  const { notifications, markAsRead, markAllAsRead, deleteNotification } =
    useNotifications();
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleNotificationClick = async (
    notification: (typeof notifications)[0],
  ) => {
    if (!notification.is_read) {
      await markAsRead(notification.id);
    }
    handleNotificationNavigation(notification, navigate);
  };

  // Handler function for deleting a single notification
  const handleDeleteClick = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevents clicking the delete button from opening/navigating the notification
    await deleteNotification(id);
  };

  return (
    <Box>
      <PageHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
        action={
          unreadCount > 0 ? (
            <Button
              variant="outlined"
              size="small"
              startIcon={<MarkEmailRead sx={{ fontSize: 18 }} />}
              onClick={() => markAllAsRead()}
            >
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <PageIntro icon={<NotificationsIcon sx={{ fontSize: 20 }} />}>
        Unread items are highlighted so you never miss important engagement on
        your content. Stay in the loop on comments, likes and moderation
        updates.
      </PageIntro>

      {notifications.length === 0 ? (
        <EmptyState
          icon={NotificationsIcon}
          title="No notifications yet"
          description="When someone interacts with your posts or an admin takes action, you'll see it here."
        />
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              onClick={() => handleNotificationClick(notification)}
              sx={{
                borderRadius: 3,
                cursor: "pointer",
                transition: "all 0.2s ease",
                bgcolor: notification.is_read
                  ? "background.paper"
                  : alpha("#2DD4BF", 0.04),
                borderColor: notification.is_read
                  ? "divider"
                  : alpha("#2DD4BF", 0.2),
                "&:hover": {
                  transform: "translateX(4px)",
                  borderColor: alpha("#2DD4BF", 0.35),
                  // Reveal delete button subtly on hover if needed, or leave visible
                  "& .delete-btn": { opacity: 1 },
                },
              }}
            >
              <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                <Box
                  sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}
                >
                  {!notification.is_read && (
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: "primary.main",
                        mt: 0.75,
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box
                      component="span"
                      sx={{
                        fontWeight: notification.is_read ? 500 : 700,
                        fontSize: "0.875rem",
                      }}
                    >
                      {notification.message}
                    </Box>
                    <Box
                      component="span"
                      sx={{
                        display: "block",
                        fontSize: "0.75rem",
                        color: "text.secondary",
                        mt: 0.5,
                      }}
                    >
                      {formatDistanceToNow(new Date(notification.created_at), {
                        addSuffix: true,
                      })}
                    </Box>
                  </Box>

                  {/* Added Delete Action Button */}
                  <IconButton
                    className="delete-btn"
                    size="small"
                    aria-label="delete notification"
                    onClick={(e) => handleDeleteClick(e, notification.id)}
                    sx={{
                      color: "text.secondary",
                      mt: -0.5,
                      mr: -0.5,
                      opacity: 0.6, // Semi-hidden by default, goes full opacity on card hover
                      transition: "opacity 0.2s ease",
                      "&:hover": {
                        color: "error.main",
                        bgcolor: alpha("#EF4444", 0.08),
                      },
                    }}
                  >
                    <DeleteOutlined sx={{ fontSize: 18 }} />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}
