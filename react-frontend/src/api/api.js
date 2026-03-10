import axios from "axios";
import { getToken, removeToken, saveToken } from "../utils/tokenStorage";

const api = axios.create({
  baseURL: "http://localhost:3000",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // sends the httpOnly refreshToken cookie automatically
});

// ─── REQUEST INTERCEPTOR ─────────────────────────────────────────────────────
// Attach the accessToken from localStorage to every outgoing request
api.interceptors.request.use((config) => {
  const token = getToken(); // ✅ checks both localStorage and sessionStorage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── RESPONSE INTERCEPTOR ────────────────────────────────────────────────────
// When any request gets a 401, try to refresh the access token silently,
// then retry the original request. If refresh also fails, log the user out.

let isRefreshing = false;         // prevents multiple simultaneous refresh calls
let failedQueue = [];             // holds requests that came in while refreshing

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response, // pass successful responses straight through

  async (error) => {
    const originalRequest = error.config;

    // Only handle 401 errors, and don't retry the refresh endpoint itself
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/auth/refresh")
    ) {
      // If a refresh is already in progress, queue this request until done
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Call refresh endpoint — the httpOnly cookie is sent automatically
        // (withCredentials: true handles this)
        const { data } = await api.post("/auth/refresh");

        const newAccessToken = data.accessToken;

        // ✅ preserve the same storage the user originally chose
        const remember = !!localStorage.getItem("accessToken");
        saveToken(newAccessToken, remember);

        api.defaults.headers.common["Authorization"] = `Bearer ${newAccessToken}`;

        // Resolve any queued requests with the new token
        processQueue(null, newAccessToken);

        // Retry the original failed request with the new token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);

      } catch (refreshError) {
        // Refresh token is also expired or invalid → force logout
        processQueue(refreshError, null);
        removeToken(); // ✅ clears both storages
        window.location.href = "/login";

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;