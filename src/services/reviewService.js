// review related API calls (CRUD operations for reviews)
// WebSocket real-time updates are handled in useWebSocketReviews.js composable
import apiClient from "../api/axios";

// Base API URL from environment variables
const BASE_API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export async function getReviews(recipeId) {
  const response = await apiClient.get(
    `${BASE_API_URL}/recipes/${recipeId}/reviews/`,
  );
  return response.data; // [{id, author, rating, comment, created_at}, ...]
}

export async function getReviewById(recipeId, reviewId) {
  const response = await apiClient.get(
    `${BASE_API_URL}/recipes/${recipeId}/reviews/${reviewId}/`,
  );
  return response.data;
}

export async function createReview(recipeId, reviewData) {
  // reviewData: {rating, comment}
  const response = await apiClient.post(
    `${BASE_API_URL}/recipes/${recipeId}/reviews/`,
    reviewData,
  );
  return response.data; // {id, author, rating, comment, created_at}
}

export async function updateReview(recipeId, reviewId, updatedData) {
  const response = await apiClient.put(
    `${BASE_API_URL}/recipes/${recipeId}/reviews/${reviewId}/`,
    updatedData,
  );
  return response.data;
}

export async function deleteReview(recipeId, reviewId) {
  await apiClient.delete(
    `${BASE_API_URL}/recipes/${recipeId}/reviews/${reviewId}/`,
  );
}

// WebSocket connection for real-time reviews is handled separately
// in the useWebSocketReviews.js composable
// This file focuses on the standard RESTful API calls for reviews.
//Thus why websocket related code is not included here,
// as it is handled in a separate composable for better separation of concerns.
