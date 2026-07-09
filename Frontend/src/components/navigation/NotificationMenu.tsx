import {
  Badge,
  Button,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Menu,
  Stack,
  Typography,
  Box,
} from "@mui/material";

import NotificationsIcon from "@mui/icons-material/Notifications";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { useNotifications } from "../../context/NotificationContext";
import { handleNotificationNavigation } from "../../services/notificationNavigation";

export default function NotificationMenu() {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const handleClose = () => setAnchorEl(null);

  return (
    <>
      <IconButton 
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-label="notifications"
        sx={{ 
          color: Boolean(anchorEl) ? "primary.main" : "text.secondary",
          bgcolor: Boolean(anchorEl) ? "action.hover" : "transparent"
        }}
      >
        <Badge
          badgeContent={unreadCount > 20 ? "20+" : unreadCount}
          color="error"
          slotProps={{ badge: { style: { fontSize: "0.65rem", height: 16, minWidth: 16 } } }}
        >
          <NotificationsIcon />
        </Badge>
      </IconButton>


      <Menu
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleClose}
        disableScrollLock
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: {
            elevation: 4,
            sx: {
              width: 360,
              maxWidth: "100%",
              borderRadius: 3,
              mt: 1, 
              overflow: "hidden", 
              border: "1px solid",
              borderColor: "divider",
            },
          },
        }}
      >
        {/* Header */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ px: 2.5, py: 1.5, bgcolor: "rgba(0, 0, 0, 0.02)" }}
        >
          <Typography variant="subtitle1" fontWeight={700} color="text.primary">
            Notifications
          </Typography>

          {unreadCount > 0 && (
            <Button 
              size="small" 
              variant="text"
              startIcon={<DoneAllIcon sx={{ fontSize: "14px !important" }} />}
              onClick={() => markAllAsRead()}
              sx={{ textTransform: "none", fontWeight: 600, fontSize: "0.75rem" }}
            >
              Mark all read
            </Button>
          )}
        </Stack>

        <Divider />

        {/* Notification List Container */}
        <List sx={{ p: 0, maxHeight: 400, overflowY: "auto" }}>
          {notifications.length === 0 ? (
            <Stack spacing={1} alignItems="center" justifyContent="center" sx={{ py: 6, px: 3, color: "text.secondary" }}>
              <NotificationsNoneIcon sx={{ fontSize: 40, opacity: 0.4 }} />
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                Your inbox is empty
              </Typography>
            </Stack>
          ) : (
            notifications.slice(0, 20).map((notification) => (
              <ListItemButton
                key={notification.id}
                onClick={async () => {
                  await markAsRead(notification.id);
                  handleNotificationNavigation(notification, navigate);
                  handleClose();
                }}
                sx={{
                  alignItems: "flex-start",
                  px: 2.5,
                  py: 1.75,
                  gap: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "rgba(0, 0, 0, 0.04)",
                  // Clean, universally transparent styling for unread state
                  bgcolor: !notification.is_read ? "rgba(25, 118, 210, 0.05)" : "transparent",
                  transition: "background-color 0.2s ease",
                  "&:hover": {
                    bgcolor: !notification.is_read ? "rgba(25, 118, 210, 0.08)" : "rgba(0, 0, 0, 0.04)",
                  },
                }}
              >
                {/* Visual Unread Indicator Dot */}
                <Box sx={{ display: "flex", alignItems: "center", pt: 0.5, minWidth: 12 }}>
                  {!notification.is_read && (
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: "primary.main",
                        boxShadow: "0 0 0 2px rgba(25, 118, 210, 0.2)",
                      }}
                    />
                  )}
                </Box>

                <ListItemText
                  primary={
                    <Typography 
                      variant="body2"
                      fontWeight={notification.is_read ? 500 : 700}
                      color="text.primary"
                      sx={{ mb: 0.5 }}
                    >
                      {notification.title}
                    </Typography>
                  }
                  secondary={
                    <Stack spacing={0.75}>
                      <Typography 
                        variant="caption" 
                        color="text.secondary"
                        sx={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          lineHeight: 1.4
                        }}
                      >
                        {notification.message}
                      </Typography>

                      <Typography variant="caption" color="text.disabled" fontWeight={500}>
                        {formatDistanceToNow(new Date(notification.created_at), {
                          addSuffix: true,
                        })}
                      </Typography>
                    </Stack>
                  }
                  sx={{ m: 0 }}
                />
              </ListItemButton>
            ))
          )}
        </List>

        <Divider />

        {/* Footer */}
        <Box sx={{ p: 1, bgcolor: "background.paper" }}>
          <Button
            fullWidth
            variant="text"
            size="medium"
            onClick={() => {
              navigate("/app/notifications");
              handleClose();
            }}
            sx={{ 
              textTransform: "none", 
              fontWeight: 600, 
              fontSize: "0.825rem",
              color: "text.secondary",
              "&:hover": { color: "primary.main", bgcolor: "rgba(0, 0, 0, 0.04)" }
            }}
          >
            View All Notifications
          </Button>
        </Box>
      </Menu>

    </>
  );
}
