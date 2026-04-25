<template>
  <!--This is the recipe card component-->
  <!--It is designed to display a recipe's image, title, category, total time, calories, and a truncated description-->
  <div class="recipe-card">
    <div class="card-header">
      <img :src="recipe.image" :alt="recipe.title" />
      <span class="category-badge">{{ recipe.category }}</span>
    </div>

    <div class="card-body">
      <h3>{{ recipe.title }}</h3>
      <div class="stats">
        <span>{{ recipe.totalTime }}m</span>
        <span>{{ recipe.calories }}kcal</span>
        <p class="description">{{ truncateText(recipe.description) }}</p>
      </div>
    </div>
    <div class="card-footer">
      <slot name="footer-actions">
        <button class="btn-primary">view Full Recipe</button>
      </slot>
    </div>
  </div>
</template>

<script setup>
// defining the shape of the data needed,
// the data points you pass into the card from your db or API(Props(ties))
const props = defineProps({
  recipe: {
    type: Object,
    required: true,
  },
});

// helper logic to truncate long descriptions/keep the description concise and visually appealing
const truncateText = (text) => {
  if (text.length > 100) {
    return text.substring(0, 100) + "...";
  }
  return text;
};
// remember to handle local UI state
// and any interactions like button clicks, navigation, etc. within the card as needed
</script>

<style scoped>
.recipe-card {
  border: 1px solid #ccc;
  border-radius: 12px;
  padding: 16px;
  margin: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.card-header {
  position: relative;
}

.card-header img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.category-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background-color: #ff6b6b;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
}

.card-body h3 {
  margin-top: 12px;
}

.stats span {
  display: inline-block;
  margin-right: 8px;
}
</style>
