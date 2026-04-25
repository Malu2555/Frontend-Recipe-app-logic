<script setup>
import { ref } from "vue";
import { useRecipeStore } from "../stores/recipeStore";
import { useRouter } from "vue-router";
import { useNotification } from "../composables/useNotification";
import RecipeForm from "../components/RecipeForm.vue";

const recipeStore = useRecipeStore();
const router = useRouter();
const { showError, showSuccess } = useNotification();

const isLoading = ref(false);

const handleAddRecipe = async (recipeData) => {
  isLoading.value = true;

  try {
    await recipeStore.createRecipe(recipeData);
    showSuccess("Recipe created successfully!");
    setTimeout(() => {
      router.push("/");
    }, 1000);
  } catch (error) {
    const errorMsg = error.response?.data?.detail || "Failed to create recipe";
    showError(errorMsg);
    console.error("Error adding recipe:", error);
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="recipe-add">
    <div class="header">
      <h2>Add New Recipe</h2>
      <p class="breadcrumb">Home > Add Recipe</p>
    </div>
    <RecipeForm @submit="handleAddRecipe" />
  </div>
</template>

<style scoped>
.recipe-add {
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
</style>
