// this file handles user ops on the recipes on django crud for saved recipes(local recipes)
import apiClient from "../api/axios";

// Base API URL from environment variables
const BASE_API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
const RECIPE_ROOT = `${BASE_API_URL}/local-recipes/`;

export const collectionService = {
  // Get all recipes in the user's collection
  async getCollection() {
    const response = await apiClient.get(RECIPE_ROOT);
    return response.data; // [{id, title, image_url, etc}, ...]
  },

  //    POST a recipe to the local django DB
  async saveToCollection(recipeData) {
    const response = await apiClient.post(RECIPE_ROOT, recipeData);
    return response.data; // {id, title, image_url, etc}
  },

  // Delete a recipe from the user's local database collection
  async deleteFromCollection(recipeId) {
    const response = await apiClient.delete(`${RECIPE_ROOT}${recipeId}/`); // remember to add the trailing slash for DRF endpoints
    return response.data;
  },
};

// import this service to a card component that displays a recipe (recipecard.vue)
// and add a "Save to Collection" button that calls saveToCollection with the recipe data when clicked.
//  Also add a "Remove from Collection" button that calls deleteFromCollection with the recipe ID when clicked.
