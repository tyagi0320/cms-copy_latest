import axiosInstance from "./axios";

export const mediaApi = {
  uploadMedia(formData: FormData) {
    return axiosInstance.post("/media/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  getPostMedia(postId: string) {
    return axiosInstance.get(`/media/post/${postId}`);
  },

  getMyMedia(){
    return axiosInstance.get("/media/");
  },

  deleteMedia(mediaId: string) {
    return axiosInstance.delete(`/media/${mediaId}`);
  },

  updateMedia(mediaId: string,
    formData: FormData
  ){
    return axiosInstance.put(`/media/${mediaId}`,formData,
      {
        headers:{
          "Content-Type":"multipart/form-data",
        }
      }
    )
  }
};
