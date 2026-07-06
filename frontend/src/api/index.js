import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

// Request interceptor: attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("cached_user");
      const { pathname } = window.location;
      if (pathname !== "/login" && pathname !== "/register") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export const register = (data) => api.post("/api/auth/register", data);
export const login = (data) => api.post("/api/auth/login", data);
export const getMe = () => api.get("/api/auth/me");
export const changePassword = (data) => api.put("/api/auth/password", data);
export const updateProfile = (data) => api.put("/api/auth/profile", data);
export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/api/auth/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const getLearningProfile = () => api.get("/api/learning-profile");
export const getLearningPath = () => api.get("/api/learning-path");

// Chat conversations
export const getConversations = () => api.get("/api/chat/conversations");
export const getConversation = (id) => api.get(`/api/chat/conversations/${id}`);
export const deleteConversation = (id) => api.delete(`/api/chat/conversations/${id}`);
export const updateConversation = (id, data) => api.patch(`/api/chat/conversations/${id}`, data);

// Knowledge resource generation
export const generateKnowledgeResource = (data) => api.post("/api/knowledge-resource/generate", data);
export const getKnowledgeResources = () => api.get("/api/knowledge-resource/list");

// Error analysis
export const analyzeError = (data) => api.post("/api/error-analysis/analyze", data);
export const getErrorAnalyses = () => api.get("/api/error-analysis/list");

// Demo data & path progress
export const generateDemoData = () => api.post("/api/learning-profile/demo-data");
export const completePathModule = (moduleId) => api.post(`/api/learning-profile/path-module/${moduleId}/complete`);

// Learning report
export const getLearningReport = () => api.get("/api/learning-report");
export const exportLearningReport = () => api.get("/api/learning-report/export");

// Knowledge base
export const searchKnowledgeBase = (q) => api.get("/api/knowledge-base/search", { params: { q } });
export const getKnowledgeCourses = () => api.get("/api/knowledge-base/courses");

// Resource export
export const exportResource = (id) => api.get(`/api/knowledge-resource/export/${id}`);
export const exportAllResources = () => api.get("/api/knowledge-resource/export-all");

// Profile collection
export const startProfileCollection = () => api.post("/api/learning-profile/collect/start");
export const answerProfileQuestion = (data) => api.post("/api/learning-profile/collect/answer", data);
export const getCollectionStatus = () => api.get("/api/learning-profile/collect/status");

// Agent collaboration status
export const getAgentStatus = (userId) => api.get("/api/agent/status", { params: { user_id: userId || 0 } });
export const getAgentActivities = (userId) => api.get("/api/agent/activities", { params: { user_id: userId || 0 } });

// Resource recommendations
export const getRecommendResources = () => api.get("/api/knowledge-resource/recommend");

// Behavior tracking
export const trackBehavior = (data) => api.post("/api/track-behavior", null, { params: data });

export default api;
