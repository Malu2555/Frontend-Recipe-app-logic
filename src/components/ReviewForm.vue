<script setup>
import { ref, reactive } from "vue";
import { useAuthStore } from "../../stores/auth";
import { useNotification } from "../../composables/useNotification";
import { useFormValidation } from "../../composables/useFormValidation";

const props = defineProps({
  recipeId: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(["submit"]);

const auth = useAuthStore();
const { showSuccess, showError } = useNotification();
const { errors } = useFormValidation();

const isSubmitting = ref(false);
const formData = reactive({
  rating: 5,
  comment: "",
});

const touched = reactive({
  rating: false,
  comment: false,
});

const validateForm = () => {
  errors.value = {};

  if (!formData.rating || formData.rating < 1 || formData.rating > 5) {
    errors.value.rating = "Rating must be between 1 and 5";
  }

  if (!formData.comment.trim()) {
    errors.value.comment = "Comment is required";
  } else if (formData.comment.trim().length < 3) {
    errors.value.comment = "Comment must be at least 3 characters";
  } else if (formData.comment.trim().length > 500) {
    errors.value.comment = "Comment cannot exceed 500 characters";
  }

  return Object.keys(errors.value).length === 0;
};

const handleSubmit = () => {
  touched.rating = true;
  touched.comment = true;

  if (!validateForm()) {
    showError("Please fix the errors and try again");
    return;
  }

  if (!auth.isAuthenticated) {
    showError("Please log in to submit a review");
    return;
  }

  isSubmitting.value = true;

  try {
    emit("submit", {
      recipe_id: props.recipeId,
      rating: formData.rating,
      comment: formData.comment,
    });

    showSuccess("Review submitted successfully!");
    formData.comment = "";
    formData.rating = 5;
    Object.keys(touched).forEach((key) => (touched[key] = false));
    Object.keys(errors.value).forEach((key) => delete errors.value[key]);
  } catch (error) {
    showError("Failed to submit review");
    console.error("Review submission error:", error);
  } finally {
    isSubmitting.value = false;
  }
};

const clearFieldError = (field) => {
  delete errors.value[field];
};
</script>

<template>
  <div class="review-form-container">
    <h3>Leave a Review</h3>

    <div v-if="!auth.isAuthenticated" class="login-prompt">
      <p>Please log in to leave a review</p>
      <router-link to="/login" class="login-link">Log in here</router-link>
    </div>

    <form v-else @submit.prevent="handleSubmit" class="review-form">
      <div class="form-group">
        <label for="rating">Rating</label>
        <div class="rating-selector">
          <select
            id="rating"
            v-model.number="formData.rating"
            @blur="touched.rating = true"
            @change="clearFieldError('rating')"
            :class="{ 'input-error': touched.rating && errors.rating }"
          >
            <option value="5">⭐⭐⭐⭐⭐ - Excellent (5)</option>
            <option value="4">⭐⭐⭐⭐ - Very Good (4)</option>
            <option value="3">⭐⭐⭐ - Good (3)</option>
            <option value="2">⭐⭐ - Fair (2)</option>
            <option value="1">⭐ - Poor (1)</option>
          </select>
        </div>
        <p v-if="touched.rating && errors.rating" class="field-error">
          {{ errors.rating }}
        </p>
      </div>

      <div class="form-group">
        <label for="comment"
          >Comment
          <span class="char-count"
            >{{ formData.comment.length }}/500</span
          ></label
        >
        <textarea
          id="comment"
          v-model="formData.comment"
          placeholder="Share your thoughts about this recipe..."
          rows="4"
          maxlength="500"
          @blur="touched.comment = true"
          @input="clearFieldError('comment')"
          :class="{ 'input-error': touched.comment && errors.comment }"
        ></textarea>
        <p v-if="touched.comment && errors.comment" class="field-error">
          {{ errors.comment }}
        </p>
      </div>

      <button type="submit" :disabled="isSubmitting" class="submit-btn">
        {{ isSubmitting ? "Submitting..." : "Submit Review" }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.review-form-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.review-form-container h3 {
  margin-top: 0;
  margin-bottom: 15px;
  color: #333;
  font-size: 1.3rem;
}

.login-prompt {
  background-color: #f0f0f0;
  padding: 15px;
  border-radius: 4px;
  text-align: center;
}

.login-prompt p {
  margin: 0 0 10px 0;
  color: #666;
}

.login-link {
  display: inline-block;
  background-color: #42b983;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  text-decoration: none;
  transition: background-color 0.3s ease;
}

.login-link:hover {
  background-color: #369970;
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

label {
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.char-count {
  font-size: 0.8rem;
  font-weight: normal;
  color: #999;
}

select,
textarea {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
  transition: border-color 0.3s ease;
}

select:focus,
textarea:focus {
  outline: none;
  border-color: #42b983;
  box-shadow: 0 0 5px rgba(66, 185, 131, 0.3);
}

select.input-error,
textarea.input-error {
  border-color: #d63031;
  background-color: #fff5f5;
}

.field-error {
  color: #d63031;
  font-size: 0.85rem;
  margin-top: 4px;
  margin-bottom: 0;
}

.submit-btn {
  background-color: #42b983;
  color: white;
  padding: 12px;
  border: none;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
  font-size: 1rem;
}

.submit-btn:hover:not(:disabled) {
  background-color: #369970;
}

.submit-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}
</style>
