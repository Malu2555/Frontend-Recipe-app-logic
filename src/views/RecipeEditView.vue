<script setup>
import { ref, onMounted } from "vue";
import { useRecipeStore } from "../stores/recipeStore";
import { useRouter, useRoute } from "vue-router";
import { useNotification } from "../composables/useNotification";
import RecipeForm from "../components/RecipeForm.vue";

const recipeStore = useRecipeStore();
const router = useRouter();
const route = useRoute();
const { showError, showSuccess } = useNotification();

const recipe = ref(null);
const isLoading = ref(true);

onMounted(async () => {
  try {
    // Fetch the recipe to edit
    const response = await recipeStore.fetchRecipeById(route.params.id);
    recipe.value = response;
  } catch (error) {
    showError("Failed to load recipe for editing");
    console.error("Error fetching recipe:", error);
    setTimeout(() => router.push("/"), 2000);
  } finally {
    isLoading.value = false;
  }
});
// everything is async because we need to wait for the API calls to complete before updating the UI or navigating to different routes. This ensures that we have the necessary data before rendering the form or redirecting the user, and it also allows us to handle any errors that may occur during these operations gracefully.
const handleUpdateRecipe = async (recipeData) => {
  try {
    await recipeStore.updateRecipe(route.params.id, recipeData);
    showSuccess("Recipe updated successfully!");
    setTimeout(() => {
      router.push(`/recipes/${route.params.id}`);
    }, 1000);
  } catch (error) {
    const errorMsg = error.response?.data?.detail || "Failed to update recipe";
    showError(errorMsg);
    console.error("Error updating recipe:", error);
  }
};
</script>

<template>
  <div class="recipe-edit">
    <div v-if="isLoading" class="loading">
      <p>Loading recipe...</p>
    </div>
    <div v-else-if="recipe">
      <div class="header">
        <h2>Edit Recipe</h2>
        <p class="breadcrumb">Home > Edit Recipe</p>
      </div>
      <RecipeForm :recipe="recipe" @submit="handleUpdateRecipe" />
    </div>
    <div v-else class="error-message">
      <p>Recipe not found. Redirecting...</p>
    </div>
  </div>
</template>

<style scoped>
.recipe-edit {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.header {
  margin-bottom: 30px;
}

.header h2 {
  margin: 0 0 5px 0;
  color: #333;
}

.breadcrumb {
  color: #999;
  font-size: 0.9rem;
  margin: 0;
}

.loading,
.error-message {
  text-align: center;
  padding: 40px;
  color: #666;
}
</style>
