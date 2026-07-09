import axiosInstance from "./axios";

export const notificationApi = {
getNotifications() {
  return axiosInstance.get(
    "/notifications/"
  );
},

  markAsRead(
    notificationId: string
  ) {
    return axiosInstance.patch(
      `/notifications/${notificationId}/read`,
      {}
    );
  },

  markAllAsRead() {
    return axiosInstance.post(
      "/notifications/read-all"
    );
  },

    deleteNotification(notificationId: string) {
    return axiosInstance.delete(
      `/notifications/${notificationId}`
    );
  },
};

