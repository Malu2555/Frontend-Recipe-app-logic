// Authentication service functions that interact with the backend API.
// This service layer abstracts away the raw API calls related to authentication,
// such as login, logout, and token refresh.
// It can also contain any additional logic related to authentication,
// such as handling user sessions or managing tokens in a more complex way if needed.
import apiClient from "../api/axios";

// Base API URL from environment variables
const BASE_API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
// login function that calls the backend API to authenticate the user
// and retrieve an access token and user info.
export async function login(username, password) {
  const response = await apiClient.post(`${BASE_API_URL}/login/`, {
    username,
    password,
  });
  return response.data; // {access_token, user_info}
}

// register function that calls the backend API to create a new user account.
export async function register(userData) {
  const response = await apiClient.post(`${BASE_API_URL}/register/`, userData);
  return response.data;
}
// logout function that calls the backend API to invalidate the user's session.
export async function logout() {
  return await apiClient.post(`${BASE_API_URL}/logout/`);
}

// checkAuthStatus function that calls the backend API to verify the user's session
// and retrieve user info if the session is valid. This is useful for maintaining
// the user's authenticated state across page reloads or when the app initializes.
export async function checkAuthStatus() {
  const response = await apiClient.get(`${BASE_API_URL}/auth/status/`);
  return response.data;
}

//so now you have a clean separation of concerns:
// - The auth store manages the authentication state and provides actions for updating that state.(auth.js(just storage))
// - The auth service handles all API interactions related to authentication.
// auth.js is focused on state management, while authService.js is focused on making API calls.
// You wilL only now import useAuthStore in your components to access the authentication state and actions,
// and import authService functions to perform login, logout, and check authentication status when needed.
