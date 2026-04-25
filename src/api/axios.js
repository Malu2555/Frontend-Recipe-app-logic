import axios from "axios";
import { useAuthStore } from "../stores/auth";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // create your base url inside a .env
  withCredentials: true, // Enable sending/receiving cookies (for HttpOnly refresh token)
});

//--REQUEST INTERCEPTOR--
// Automatically attach the Access Token to every single request
apiClient.interceptors.request.use((config) => {
  const auth = useAuthStore();
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

//--RESPONSE INTERCEPTORS--
// This is the "Safety Net" that catches 401 errors and refreshes tokens

apiClient.interceptors.response.use(
  (response) => response, // if the request succeeds, just pass it through
  async (error) => {
    const auth = useAuthStore();
    const originalRequest = error.config;

    // if error is 401 and we haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Ask Django for a new Access Token using the Refresh Token (HttpOnly cookie)
        const refreshResponse = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/token/refresh/`,
          {},
          { withCredentials: true }, // Send cookies to get new token
        );

        // Store new access token
        const newAccessToken = refreshResponse.data.access;
        auth.setToken(newAccessToken);

        // Update the original request with new token and retry
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // If refresh token is also expired, user must log in again
        auth.logout();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
