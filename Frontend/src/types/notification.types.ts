export interface Notification {
  id: string;
  user_id: string;
  sender_id: string | null;

  type: string;

  title: string;
  message: string;

  reference_id: string | null;

  is_read: boolean;

  created_at: string;
}

export interface NotificationResponse {
  success: boolean;
  page: number;
  limit: number;
  data: Notification[];
}

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (
    notificationId: string
  ) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
}


