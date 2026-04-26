import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ─── Auth ──────────────────────────────────────────────
export const authAPI = {
  signup: (data)  => api.post("/auth/signup", data),
  login:  (data)  => api.post("/auth/login",  data),
  getMe:  ()      => api.get("/auth/me"),
};

// ─── Posts ─────────────────────────────────────────────
export const postsAPI = {
  getFeed:      (page = 1) => api.get(`/posts?page=${page}`),
  create:       (data)     => api.post("/posts", data),
  toggleLike:   (id)       => api.post(`/posts/${id}/like`),
  addComment:   (id, data) => api.post(`/posts/${id}/comment`, data),
  deletePost:   (id)       => api.delete(`/posts/${id}`),
};

// ─── Connections ───────────────────────────────────────
export const connectionsAPI = {
  getAll:        ()   => api.get("/connections"),
  getRequests:   ()   => api.get("/connections/requests"),
  sendRequest:   (id) => api.post(`/connections/request/${id}`),
  accept:        (id) => api.post(`/connections/accept/${id}`),
  reject:        (id) => api.post(`/connections/reject/${id}`),
};

// ─── Chat ──────────────────────────────────────────────
export const chatAPI = {
  getList:         ()        => api.get("/chat/conversations"),
  getConversation: (userId)  => api.get(`/chat/${userId}`),
  send:            (userId, data) => api.post(`/chat/${userId}`, data),
};

// ─── Identity ──────────────────────────────────────────
export const identityAPI = {
  reveal:      (userId) => api.post(`/identity/reveal/${userId}`),
  hide:        (userId) => api.post(`/identity/hide/${userId}`),
  getRevealed: ()       => api.get("/identity/revealed"),
};

// ─── Admin ─────────────────────────────────────────────
export const adminAPI = {
  getReports:    ()         => api.get("/admin/reports"),
  getUsers:      ()         => api.get("/admin/users"),
  ban:           (id, data) => api.post(`/admin/ban/${id}`, data),
  unban:         (id)       => api.post(`/admin/unban/${id}`),
  deletePost:    (id)       => api.delete(`/admin/posts/${id}`),
  resolveReport: (id, data) => api.patch(`/admin/reports/${id}`, data),
  fileReport:    (data)     => api.post("/admin/report", data),
};

export default api;
