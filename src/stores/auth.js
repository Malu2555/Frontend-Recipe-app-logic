import { defineStore } from "pinia";
import { ref, computed } from "vue";
import apiClient from "../api/axios";
import * as authService from "../services/authService";

// this file handles logins and logouts,
// stores the access token and user information in the Pinia store.
// Refresh token is managed by Django via HttpOnly cookies.
export const useAuthStore = defineStore("auth", () => {
  const token = ref(null);
  const user = ref(null);

  const isAuthenticated = computed(() => !!token.value);
// ASYNC-wait for Django API calls to login, logout, and check authentication status.
//so a network delay won't cause issues with the state management in the store.
  async function login(accessToken, userInfo = null) {
    token.value = accessToken;
    user.value = userInfo;
  }

  async function logout() {
    await authService.logout(); // if Django has a logout endpoint
    token.value = null;
    user.value = null;
  }

  async function deleteAccount() {
    await authService.deleteAccount();
    token.value = null;
    user.value = null;
  }
// not ASYNC because we just want to update the token in the store without making an API call.
  function setToken(accessToken) {
    token.value = accessToken;
  }

  async function checkAuthStatus() {
    // Verify session with backend using HttpOnly cookies
    // If refresh token cookie is valid, backend will return user info
    try {
      const response = await apiClient.get("/auth/status/"); // Adjust endpoint as needed
      if (response.data && response.data.user) {
        user.value = response.data.user;
        return true;
      }
      return false;
    } catch (error) {
      // Refresh token invalid or expired
      logout();
      return false;
    }
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    logout,
    deleteAccount,
    checkAuthStatus,
    setToken,
  };
});

// This store manages the authentication state of the user,
// including the access token and user information.
// The access token is stored in memory (Pinia state).
// The refresh token is managed by Django via HttpOnly cookies,
// automatically sent with each request by the browser.
// The store provides actions for logging in, logging out,
//  and checking authentication status,etc.
//Now you are missing the service layer for authentication,
//which would handle the actual API calls related to login, logout, and token refresh.
//This keeps your store focused on state management
// and allows you to reuse the authentication logic across different components.
//create a new file src/services/authService.js
//and move all API calls related to authentication there.
