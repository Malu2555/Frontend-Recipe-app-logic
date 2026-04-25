<script setup>
import RecipeCard from "../components/LayoutUI/RecipeCard.vue";
import { useRecipeStore } from "../stores/recipeStore";
import { onMounted } from "vue";

const recipeStore = useRecipeStore();

onMounted(() => {
  recipeStore.fetchRecipes(1); // Fetch page 1
});
</script>

<template>
  <div class="recipe-container">
    <h1>Our Recipes</h1>

    <div v-if="recipeStore.loading" class="loading">
      <p>Loading delicious recipes...</p>
    </div>
    <div v-else>
      <div class="recipe-grid">
        <RecipeCard
          v-for="recipe in recipeStore.recipes"
          :key="recipe.id"
          :recipe="recipe"
        />
      </div>

      <!-- Pagination Controls -->
      <div class="pagination">
        <button
          @click="recipeStore.previousPage"
          :disabled="!recipeStore.hasPreviousPage"
        >
          ← Previous
        </button>
        <span>Page {{ recipeStore.currentPage }}</span>
        <button
          @click="recipeStore.nextPage"
          :disabled="!recipeStore.hasNextPage"
        >
          Next →
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 40px;
  padding: 20px;
}

.pagination button {
  padding: 10px 20px;
  background-color: var(--primary);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.pagination button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}
</style>
