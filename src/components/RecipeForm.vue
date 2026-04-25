<template>
  <form @submit.prevent="submitForm" class="recipe-form">
    <div class="form-group">
      <label for="title">Recipe Title</label>
      <input
        id="title"
        v-model="formData.title"
        type="text"
        placeholder="Enter recipe title"
      />
    </div>

    <div class="form-group">
      <label for="description">Description</label>
      <textarea
        id="description"
        v-model="formData.description"
        placeholder="Describe your recipe..."
        rows="3"
      ></textarea>
    </div>

    <div class="form-group">
      <label for="category">Category</label>
      <select id="category" v-model="formData.category">
        <option v-for="cat in categories" :key="cat" :value="cat">
          {{ cat }}
        </option>
      </select>
    </div>

    <div class="form-group">
      <label for="cookTime">Cook Time (minutes)</label>
      <input
        id="cookTime"
        v-model.number="formData.cookTime"
        type="number"
        min="1"
      />
    </div>

    <div class="form-group">
      <label for="servings">Servings</label>
      <input
        id="servings"
        v-model.number="formData.servings"
        type="number"
        min="1"
      />
    </div>

    <div class="form-actions">
      <button type="submit" :disabled="isSubmitting" class="btn-submit">
        {{
          isSubmitting
            ? recipe
              ? "Updating..."
              : "Creating..."
            : recipe
              ? "Update Recipe"
              : "Create Recipe"
        }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, reactive, watch } from "vue";
import { useNotification } from "../composables/useNotification";

const props = defineProps({
  recipe: Object,
});

const emit = defineEmits(["submit"]);

const { showError } = useNotification();

const isSubmitting = ref(false);

const formData = reactive({
  title: "",
  description: "",
  category: "Breakfast",
  cookTime: 0,
  servings: 1,
});

const categories = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Dessert",
  "Snack",
  "Beverage",
];

// Load recipe data if editing
watch(
  () => props.recipe,
  (recipe) => {
    if (recipe) {
      formData.title = recipe.title || "";
      formData.description = recipe.description || "";
      formData.category = recipe.category || "Breakfast";
      formData.cookTime = recipe.cook_time || 0;
      formData.servings = recipe.servings || 1;
    }
  },
  { immediate: true },
);

const submitForm = () => {
  if (!formData.title.trim()) {
    showError("Please enter a recipe title");
    return;
  }

  if (!formData.description.trim()) {
    showError("Please enter a description");
    return;
  }

  if (formData.cookTime < 1) {
    showError("Cook time must be at least 1 minute");
    return;
  }

  if (formData.servings < 1) {
    showError("Servings must be at least 1");
    return;
  }

  isSubmitting.value = true;
  try {
    emit("submit", formData);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.recipe-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

label {
  font-weight: 600;
  color: #333;
  font-size: 0.95rem;
}

input[type="text"],
input[type="number"],
textarea,
select {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
}

input[type="text"]:focus,
input[type="number"]:focus,
textarea:focus,
select:focus {
  outline: none;
  border-color: #42b983;
  box-shadow: 0 0 5px rgba(66, 185, 131, 0.2);
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.btn-submit {
  flex: 1;
  padding: 12px;
  background-color: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.btn-submit:hover:not(:disabled) {
  background-color: #369970;
}

.btn-submit:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}
</style>
