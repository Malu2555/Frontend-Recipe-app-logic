<script setup>
import { ref, onMounted, computed } from "vue";
import RecipeCard from "../components/LayoutUI/RecipeCard.vue";
import SearchBar from "../components/LayoutUI/SearchBar.vue";
import { recipeService } from "../services/recipeService";

const recipes = ref([]);
const loading = ref(false);
const error = ref(null);
const searchQuery = ref("");
const noResults = ref(false);
const currentPage = ref(1);
const itemsPerPage = ref(12);
const totalCount = ref(0);

// Computed properties for pagination
const totalPages = computed(() =>
  Math.ceil(totalCount.value / itemsPerPage.value),
);
const hasNextPage = computed(() => currentPage.value < totalPages.value);
const hasPreviousPage = computed(() => currentPage.value > 1);

/**
 * Fetch all recipes for initial load with pagination
 */
const fetchAllRecipes = async () => {
  loading.value = true;
  error.value = null;
  noResults.value = false;
  currentPage.value = 1;

  try {
    // Use search with empty query to get all recipes
    const response = await recipeService.search("", {
      page: currentPage.value,
      limit: itemsPerPage.value,
    });
    recipes.value = response.results || [];
    totalCount.value = response.count || 0;
    noResults.value = recipes.value.length === 0;
  } catch (err) {
    console.error("Failed to fetch recipes:", err);
    error.value = "Failed to load recipes. Please try again later.";
    recipes.value = [];
  } finally {
    loading.value = false;
  }
};

/**
 * Handle search functionality with debounce from SearchBar component
 * @param {string} query - Search query from user input
 */
const handleSearch = async (query) => {
  searchQuery.value = query;
  currentPage.value = 1;

  // If search query is empty, load all recipes
  if (!query.trim()) {
    await fetchAllRecipes();
    return;
  }

  loading.value = true;
  error.value = null;
  noResults.value = false;

  try {
    const response = await recipeService.search(query, {
      page: currentPage.value,
      limit: itemsPerPage.value,
    });
    recipes.value = response.results || [];
    totalCount.value = response.count || 0;
    noResults.value = recipes.value.length === 0;
  } catch (err) {
    console.error("Search failed:", err);
    error.value = "Search failed. Please try again.";
    recipes.value = [];
  } finally {
    loading.value = false;
  }
};

/**
 * Navigate to recipe details (for guest users)
 * @param {number} recipeId - Recipe ID
 */
const viewRecipeDetails = (recipeId) => {
  // Route to recipe details view (guest mode)
  // You can update this to your actual routing logic
  console.log("Viewing recipe details for:", recipeId);
  // Example: router.push(`/recipe/${recipeId}`)
};

/**
 * Handle next page navigation
 */
const nextPage = async () => {
  if (hasNextPage.value) {
    currentPage.value++;
    if (searchQuery.value.trim()) {
      await handleSearch(searchQuery.value);
    } else {
      await fetchAllRecipes();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

/**
 * Handle previous page navigation
 */
const previousPage = async () => {
  if (hasPreviousPage.value) {
    currentPage.value--;
    if (searchQuery.value.trim()) {
      await handleSearch(searchQuery.value);
    } else {
      await fetchAllRecipes();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

// Load recipes on component mount
onMounted(() => {
  fetchAllRecipes();
});
</script>

<template>
  <div class="guest-landing-container">
    <!-- Header Section -->
    <section class="hero-section">
      <h1>Discover Amazing Recipes</h1>
      <p>Browse our collection of delicious recipes - no login required!</p>
    </section>

    <!-- Search Section -->
    <section class="search-section">
      <SearchBar @search="handleSearch" />
    </section>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <p>🔍 Loading recipes...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <p>⚠️ {{ error }}</p>
      <button @click="fetchAllRecipes" class="btn-retry">Try Again</button>
    </div>

    <!-- No Results State -->
    <div v-else-if="noResults" class="no-results-state">
      <p v-if="searchQuery">
        No recipes found for "<strong>{{ searchQuery }}</strong
        >". Try a different search!
      </p>
      <p v-else>No recipes available at the moment.</p>
      <button @click="fetchAllRecipes" class="btn-reset">
        View All Recipes
      </button>
    </div>

    <!-- Recipes Grid -->
    <div v-else class="recipes-section">
      <p class="results-count" v-if="searchQuery">
        Found {{ recipes.length }} recipe(s) for "{{ searchQuery }}"
      </p>

      <div class="recipe-grid">
        <RecipeCard v-for="recipe in recipes" :key="recipe.id" :recipe="recipe">
          <template #footer-actions>
            <button
              @click="viewRecipeDetails(recipe.id)"
              class="btn-view-recipe"
            >
              View Full Recipe
            </button>
          </template>
        </RecipeCard>
      </div>

      <!-- Pagination Controls -->
      <div class="pagination">
        <button
          @click="previousPage"
          :disabled="!hasPreviousPage"
          class="pagination-btn"
        >
          ← Previous
        </button>
        <span class="page-info">
          Page {{ currentPage }} of {{ totalPages }}
        </span>
        <button
          @click="nextPage"
          :disabled="!hasNextPage"
          class="pagination-btn"
        >
          Next →
        </button>
      </div>
    </div>

    <!-- Footer Call-to-Action -->
    <section class="cta-section">
      <p>
        Want to save your favorite recipes?
        <router-link to="/login">Sign in</router-link> or
        <router-link to="/register">create an account</router-link>.
      </p>
    </section>
  </div>
</template>

<style scoped>
.guest-landing-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

.hero-section {
  text-align: center;
  padding: 60px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  margin-bottom: 40px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.hero-section h1 {
  font-size: 3em;
  margin: 0 0 10px 0;
  font-weight: bold;
}

.hero-section p {
  font-size: 1.2em;
  margin: 0;
  opacity: 0.9;
}

.search-section {
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
}

.recipes-section {
  margin-bottom: 40px;
}

.results-count {
  text-align: center;
  color: #666;
  margin-bottom: 20px;
  font-size: 1em;
}

.recipe-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.loading-state,
.error-state,
.no-results-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 40px;
}

.loading-state p,
.error-state p,
.no-results-state p {
  font-size: 1.2em;
  color: #333;
  margin: 0 0 20px 0;
}

.no-results-state p strong {
  color: #667eea;
}

.btn-retry,
.btn-reset {
  padding: 10px 20px;
  background-color: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1em;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.btn-retry:hover,
.btn-reset:hover {
  background-color: #764ba2;
}

.btn-view-recipe {
  padding: 8px 16px;
  background-color: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  width: 100%;
}

.btn-view-recipe:hover {
  background-color: #764ba2;
}

.cta-section {
  text-align: center;
  padding: 40px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.cta-section p {
  font-size: 1.1em;
  color: #333;
  margin: 0;
}

.cta-section a {
  color: #667eea;
  text-decoration: none;
  font-weight: bold;
  transition: color 0.3s ease;
}

.cta-section a:hover {
  color: #764ba2;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 40px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.pagination-btn {
  padding: 10px 20px;
  background-color: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.3s ease;
}

.pagination-btn:hover:not(:disabled) {
  background-color: #764ba2;
}

.pagination-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.page-info {
  font-weight: bold;
  color: #333;
  min-width: 150px;
  text-align: center;
}

/* Responsive Design */
@media (max-width: 768px) {
  .hero-section h1 {
    font-size: 2em;
  }

  .recipe-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
}

@media (max-width: 480px) {
  .hero-section {
    padding: 40px 20px;
  }

  .hero-section h1 {
    font-size: 1.5em;
  }

  .hero-section p {
    font-size: 1em;
  }

  .recipe-grid {
    grid-template-columns: 1fr;
  }

  .pagination {
    flex-direction: column;
    gap: 10px;
  }

  .pagination-btn {
    width: 100%;
  }
}
</style>
