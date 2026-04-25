<script setup>
//This is where the fetch happens
//Instead of putting this logic in app.vue,to save memory
// This is the boss page that grabs data and feeds it into the "frame: RecipeDetailsLayout.vue"
import { ref, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import RecipeDetailsLayout from "../components/LayoutUI/RecipeDetailsLayout.vue";
import RecipeCard from "../components/LayoutUI/RecipeCard.vue";
import ReviewView from "../components/ReviewView.vue";
import { useRecipeStore } from "../stores/recipeStore";
import apiClient from "../api/axios";
// since  we told the router props:true, we can directly access the recipe id as a prop
const props = defineProps({
  id: String,
  required: true,
});
const recipe = ref(null);
const isLoading = ref(true);
const relatedRecipes = ref([]);
const router = useRouter();
const recipeStore = useRecipeStore();

const fetchRecipeDetails = async () => {
  try {
    const response = await apiClient.get(`/recipes/${props.id}/`);
    recipe.value = response.data;
  } catch (error) {
    console.error("Error fetching recipe details:", error);
  } finally {
    isLoading.value = false;
  }
};
// Fetch related recipes based on the same category
const fetchRelatedRecipes = async () => {
  if (!recipe.value) return;
  try {
    const response = await apiClient.get(
      `/recipes/?category=${recipe.value.category}`,
    );
    relatedRecipes.value = response.data;
  } catch (error) {
    console.error("Error fetching related recipes:", error);
  }
};

// fetch recipe details when the component is mounted
// hope you have noticed that this file's logic
// is only responsible for fetching the data and feeding it into the layout component,
// and not handling any other CRUD Operations like creating, updating, or deleting recipes,
// which would be handled in other components or views as needed,
onMounted(() => {
  fetchRecipeDetails();
  fetchRelatedRecipes();
});

const handleDelete = async () => {
  if (confirm("Are you sure you want to delete this recipe?")) {
    try {
      await recipeStore.deleteRecipe(props.id);
      router.push("/");
    } catch (error) {
      console.error("Error deleting recipe:", error);
    }
  }
};

//watch for I.D changes(in case user clicks on a related recipe) and refetch the details
watch(
  () => props.id,
  (newId, oldId) => {
    if (newId !== oldId) {
      fetchRecipeDetails();
      fetchRelatedRecipes();
    }
  },
);
</script>

<template>
  <div v-if="isLoading" class="loading-state">
    <h2>Stirring the pot</h2>
  </div>
  <RecipeDetailsLayout v-else-if="recipe">
    <template #header>
      <div class="hero-section">
        <h1>{{ recipe.title }}</h1>
        <img :src="recipe.image" :alt="recipe.title" class="hero-img" />
      </div>
    </template>
    <template #content>
      <div class="instructions">
        <h2>How to make it</h2>
        <p>{{ recipe.description }}</p>
      </div>

      <!-- Reviews Section -->
      <ReviewView :recipe-id="recipe.id" />
    </template>

    <template #sidebar>
      <div class="sidebar-content">
        <h3>Related Dishes</h3>
        <RecipeCard v-for="r in relatedRecipes" :key="r.id" :recipe="r" />
      </div>
    </template>
  </RecipeDetailsLayout>
  <div v-else class="not-found">
    <h2>Recipe not found</h2>
  </div>
  <button v-if="recipe" @click="handleDelete" class="btn-delete">
    Delete Recipe
  </button>
</template>

<style scoped>
.hero-img {
  width: 100%;
  max-height: 400px;
  object-fit: cover;
  border-radius: 12px;
}
.loading-state {
  text-align: center;
  padding: 4rem;
}
.not-found {
  text-align: center;
  padding: 4rem;
  color: #666;
}
.btn-delete {
  display: block;
  margin: 20px auto;
  padding: 10px 20px;
  background-color: #dc3545;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}
.btn-delete:hover {
  background-color: #c82333;
}
</style>
