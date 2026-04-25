// handle your CRUD operations here, and export them for use in your components
import apiClient from "../api/axios";
import { defineStore } from "pinia";
import { useAuthStore } from "./auth";
import * as recipeService from "../services/recipeService";
// This store manages the state of recipes
// and provides actions to interact with the API through the service layer.
// The store is responsible for holding the list of recipes and any loading states,
// while the service layer handles the actual API calls and any related logic.
export const useRecipeStore = defineStore("recipes", {
  state: () => ({
    recipes: [],
    loading: false,
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  }),
  actions: {
    // 1. Fetch all recipes-All of the below are just actions that call
    //  the service layer functions and handle state updates and error handling.
    async fetchRecipes(page = 1) {
      this.loading = true;
      this.currentPage = page;
      try {
        const data = await recipeService.fetchRecipes(page, this.pageSize);
        this.recipes = data.results;
        this.totalCount = data.count;
        this.hasNextPage = !!data.next;
        this.hasPreviousPage = !!data.previous;
        return this.recipes;
      } catch (error) {
        console.error("Error fetching recipes:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // 1b. Fetch a single recipe by ID
    async fetchRecipeById(recipeId) {
      try {
        return await recipeService.fetchRecipeById(recipeId);
      } catch (error) {
        console.error("Error fetching recipe:", error);
        throw error;
      }
    },

    // 2. Create a new recipe
    async createRecipe(recipeData) {
      const auth = useAuthStore();
      if (!auth.isAuthenticated) {
        throw new Error("User must be authenticated to create recipes");
      }

      try {
        const response = await recipeService.createRecipe(recipeData);
        this.recipes.push(response);
        return response;
      } catch (error) {
        console.error("Error creating recipe:", error);
        throw error;
      }
    },

    // 3. Update an existing recipe
    async updateRecipe(recipeId, updatedData) {
      try {
        const response = await recipeService.updateRecipe(
          recipeId,
          updatedData,
        );
        const index = this.recipes.findIndex((r) => r.id === recipeId);
        if (index !== -1) {
          this.recipes[index] = response;
        }
        return response;
      } catch (error) {
        console.error("Error updating recipe:", error);
        throw error;
      }
    },

    // 4. Delete a recipe
    async deleteRecipe(recipeId) {
      try {
        await recipeService.deleteRecipe(recipeId);
        this.recipes = this.recipes.filter((r) => r.id !== recipeId);
      } catch (error) {
        console.error("Error deleting recipe:", error);
        throw error;
      }
    },
   //pagination actions i.e next and previous page functions that call the fetchRecipes action with the appropriate page number.
    async nextPage() {
      if (this.hasNextPage) {
        await this.fetchRecipes(this.currentPage + 1);
      }
    },

    async previousPage() {
      if (this.hasPreviousPage) {
        await this.fetchRecipes(this.currentPage - 1);
      }
    },
  },
});
