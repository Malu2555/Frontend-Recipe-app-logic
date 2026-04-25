<script setup>
import { props as componentProps } from "vue";
import ReviewForm from "./ReviewForm.vue";
import ReviewsList from "./ReviewsList.vue";
import * as reviewService from "../services/reviewService";
import { useWebSocketReviews } from "../composables/useWebSocketReviews";
import { useNotification } from "../composables/useNotification";
// a file that handles the review section of the recipe details page,
// allowing users to submit, update, and delete reviews in real-time using WebSockets.
const props = defineProps({
  recipeId: {
    type: String,
    required: true,
  },
});

const { showError } = useNotification();

const { reviews, isConnected, error, sendReview, updateReview, deleteReview } =
  useWebSocketReviews(props.recipeId);

const handleReviewSubmit = (reviewData) => {
  try {
    sendReview(reviewData);
  } catch (err) {
    showError("Failed to submit review");
    console.error("Submit error:", err);
  }
};

const handleReviewDelete = (reviewId) => {
  try {
    deleteReview(reviewId);
  } catch (err) {
    showError("Failed to delete review");
    console.error("Delete error:", err);
  }
};

const handleReviewUpdate = (reviewData) => {
  try {
    updateReview(reviewData.id, reviewData);
  } catch (err) {
    showError("Failed to update review");
    console.error("Update error:", err);
  }
};
</script>

<template>
  <div class="reviews-container">
    <div v-if="error" class="error-banner">
      {{ error }}
    </div>

    <ReviewForm :recipe-id="props.recipeId" @submit="handleReviewSubmit" />

    <ReviewsList
      :reviews="reviews"
      :is-connected="isConnected"
      @delete="handleReviewDelete"
      @update="handleReviewUpdate"
    />
  </div>
</template>

<style scoped>
.reviews-container {
  margin: 20px 0;
}

.error-banner {
  background-color: #f8d7da;
  color: #721c24;
  padding: 12px 16px;
  border-radius: 4px;
  margin-bottom: 15px;
  border: 1px solid #f5c6cb;
}
</style>
