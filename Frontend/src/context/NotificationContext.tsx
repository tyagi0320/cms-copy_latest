import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from "react";

import toast from "react-hot-toast";

import { useAuth } from "./AuthContext";

import { notificationApi } from "../api/notificationApi";
import { notificationSocket } from "../services/notificationSocket";

import type {
  Notification,
  NotificationContextType,
} from "../types/notification.types";

const NotificationContext = createContext<NotificationContextType | null>(null);

interface Props {
  children: ReactNode;
}

export function NotificationProvider({ children }: Props) {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState<Notification[]>([]);

  const refreshNotifications = useCallback(async () => {
    try {
      const response = await notificationApi.getNotifications();

      setNotifications(response.data.data);
    } catch (error) {
      console.error("FAILED TO LOAD NOTIFICATIONS", error);
    }
  }, []);

  const markAsRead = useCallback(async (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId
          ? {
              ...n,
              is_read: true,
            }
          : n,
      ),
    );

    try {
      await notificationApi.markAsRead(notificationId);
    } catch (error) {
      console.error("FAILED TO MARK NOTIFICATION AS READ", error);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId
            ? {
                ...n,
                is_read: false,
              }
            : n,
        ),
      );
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) =>
      prev.map((n) => ({
        ...n,
        is_read: true,
      })),
    );

    try {
      await notificationApi.markAllAsRead();
    } catch (error) {
      console.error("FAILED TO MARK ALL AS READ", error);
      await refreshNotifications();
    }
  }, [refreshNotifications]);

  const deleteNotification = useCallback(async (notificationId: string) => {
    let backupNotifications: Notification[] = [];
    
    setNotifications((prev) => {
      backupNotifications = prev;
      return prev.filter((n) => n.id !== notificationId);
    });

    try {
      await notificationApi.deleteNotification(notificationId);
      toast.success("Notification deleted");
    } catch (error) {
      console.error("FAILED TO DELETE NOTIFICATION", error);
      toast.error("Failed to delete notification");
      setNotifications(backupNotifications);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }

    void refreshNotifications();

    notificationSocket.connect(user.id, (notification) => {
      console.log("REALTIME NOTIFICATION", notification);

      setNotifications((prev) => [notification, ...prev]);

      toast.success(notification.title);
    });

    return () => {
      notificationSocket.disconnect();
    };
  }, [user, refreshNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications],
  );

  const value = useMemo<NotificationContextType>(
    () => ({
      notifications,
      unreadCount,
      markAsRead,
      markAllAsRead,
      refreshNotifications,
      deleteNotification, 
    }),
    [notifications, unreadCount, markAsRead, markAllAsRead, refreshNotifications, deleteNotification], // Added here
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider",
    );
  }

  return context;
}
