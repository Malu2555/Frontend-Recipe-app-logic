import apiClient from "../api/axios";

// Base API URL from environment variables
const BASE_API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

// Recipe service configuration with merged search capability and platform tracking
export const recipeService = {
  platform: "web",
  apiBase: BASE_API_URL,

  /**
   * Unified search across merged Django endpoint (handles local DB + Spoonacular)
   * @param {string} query - Search query
   * @param {Object} filters - Additional filters (page, limit, category, cuisine, etc)
   * @returns {Promise<Object>} Merged results with platform tracking
   */
  async search(query, filters = {}) {
    try {
      const response = await apiClient.get(`${BASE_API_URL}/unified-search/`, {
        params: {
          query: query,
          ...filters,
          platform: this.platform,
        },
      });

      return {
        platform: this.platform,
        query: query,
        results: response.data.results || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      console.error("Merged search failed:", error);
      throw error;
    }
  },

  /**
   * Get recipe details handling ID overlaps between local DB and Spoonacular
   * @param {number|string} id - Recipe ID
   * @param {string} source - Data source: "local" or "spoonacular"
   * @returns {Promise<Object>} Recipe details with source attribution
   */
  async getDetails(id, source) {
    try {
      const response = await apiClient.get(`${BASE_API_URL}/recipes/${id}/`, {
        params: {
          source: source,
          platform: this.platform,
        },
      });
      return {
        ...response.data,
        source: source,
      };
    } catch (error) {
      console.error(`Failed to fetch recipe ${id} from ${source}:`, error);
      throw error;
    }
  },

  /**
   * Get all recipes with pagination and filtering
   * @param {Object} filters - Pagination and filter options (page, limit, category, etc)
   * @returns {Promise<Object>} Paginated recipes
   */
  async getAllRecipes(filters = {}) {
    try {
      const response = await apiClient.get(`${BASE_API_URL}/recipes/`, {
        params: {
          ...filters,
          platform: this.platform,
        },
      });
      return {
        results: response.data.results || response.data || [],
        count: response.data.count || 0,
        next: response.data.next || null,
        previous: response.data.previous || null,
      };
    } catch (error) {
      console.error("Failed to fetch recipes:", error);
      throw error;
    }
  },

  /**
   * Get recipes by category
   * @param {string} category - Recipe category
   * @param {Object} filters - Pagination and filter options
   * @returns {Promise<Object>} Filtered recipes
   */
  async getByCategory(category, filters = {}) {
    try {
      const response = await apiClient.get(
        `${BASE_API_URL}/recipes/by-category/`,
        {
          params: {
            category: category,
            ...filters,
            platform: this.platform,
          },
        },
      );
      return {
        results: response.data.results || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      console.error(`Failed to fetch recipes for category ${category}:`, error);
      throw error;
    }
  },

  /**
   * Create a new local recipe (for authenticated users)
   * @param {Object} recipeData - Recipe data
   * @returns {Promise<Object>} Created recipe
   */
  async createRecipe(recipeData) {
    try {
      const response = await apiClient.post(
        `${BASE_API_URL}/local-recipes/`,
        recipeData,
      );
      return response.data;
    } catch (error) {
      console.error("Failed to create recipe:", error);
      throw error;
    }
  },

  /**
   * Update a local recipe
   * @param {number} recipeId - Recipe ID
   * @param {Object} recipeData - Updated recipe data
   * @returns {Promise<Object>} Updated recipe
   */
  async updateRecipe(recipeId, recipeData) {
    try {
      const response = await apiClient.put(
        `${BASE_API_URL}/local-recipes/${recipeId}/`,
        recipeData,
      );
      return response.data;
    } catch (error) {
      console.error(`Failed to update recipe ${recipeId}:`, error);
      throw error;
    }
  },

  /**
   * Delete a local recipe
   * @param {number} recipeId - Recipe ID
   * @returns {Promise<void>}
   */
  async deleteRecipe(recipeId) {
    try {
      await apiClient.delete(`${BASE_API_URL}/local-recipes/${recipeId}/`);
    } catch (error) {
      console.error(`Failed to delete recipe ${recipeId}:`, error);
      throw error;
    }
  },

  /**
   * Get recipe trending/popular recipes
   * @param {Object} filters - Pagination and filter options
   * @returns {Promise<Object>} Popular recipes
   */
  async getTrending(filters = {}) {
    try {
      const response = await apiClient.get(
        `${BASE_API_URL}/recipes/trending/`,
        {
          params: {
            ...filters,
            platform: this.platform,
          },
        },
      );
      return {
        results: response.data.results || [],
        count: response.data.count || 0,
      };
    } catch (error) {
      console.error("Failed to fetch trending recipes:", error);
      throw error;
    }
  },
};
