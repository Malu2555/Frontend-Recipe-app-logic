// user related API calls (profile, chef badge application, etc)
import apiClient from "../api/axios";

// Base API URL from environment variables
const BASE_API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export async function getUserProfile(userId) {
  const response = await apiClient.get(`${BASE_API_URL}/users/${userId}/`);
  return response.data; // {id, username, avatar, is_chef, badges, etc}
}

export async function updateProfile(userId, profileData) {
  const response = await apiClient.put(
    `${BASE_API_URL}/users/${userId}/`,
    profileData,
  );
  return response.data;
}

export async function applyForChefBadge(userId, certificationData) {
  const response = await apiClient.post(
    `${BASE_API_URL}/users/${userId}/apply-chef/`,
    certificationData,
  );
  return response.data; // {status: "pending"} or {status: "approved", badge: "chef"}
}

export async function getChefStatus(userId) {
  const response = await apiClient.get(
    `${BASE_API_URL}/users/${userId}/chef-status/`,
  );
  return response.data; // {is_chef: true, badge: "gold_chef", verified_date: "2026-04-19"}
}

//services only handle API calls and related logic,so never import auth store here.
