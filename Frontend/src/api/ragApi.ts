import axiosInstance from "./axios";

interface SummarizeResponse {
  success: boolean;
  summary: string;
}

interface AskResponse {
  success: boolean;
  answer: string;
}

interface QuestionRequest {
  question: string;
}

export const ragApi = {
  summarizePost(postId: string) {
    return axiosInstance.post<SummarizeResponse>(
      `/rag/${postId}/summarize`
    );
  },

  askQuestion(postId: string, question: string) {
    return axiosInstance.post<AskResponse>(
      `/rag/${postId}/ask`,
      { question } as QuestionRequest
    );
  },
};