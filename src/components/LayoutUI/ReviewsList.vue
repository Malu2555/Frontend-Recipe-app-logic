<script setup>
import { ref } from "vue";
import { useAuthStore } from "../../stores/auth";
import { useNotification } from "../../composables/useNotification";
// This component displays the list of reviews for a recipe
const props = defineProps({
  reviews: {
    type: Array,
    default: () => [],
  },
  isConnected: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["delete", "update"]);

const auth = useAuthStore();
const { showSuccess, showError } = useNotification();

const editingId = ref(null);
const editComment = ref("");
const editRating = ref(5);

const startEdit = (review) => {
  editingId.value = review.id;
  editComment.value = review.comment;
  editRating.value = review.rating;
};

const cancelEdit = () => {
  editingId.value = null;
  editComment.value = "";
  editRating.value = 5;
};

const saveEdit = (reviewId) => {
  if (!editComment.value.trim()) {
    showError("Comment cannot be empty");
    return;
  }

  emit("update", {
    id: reviewId,
    comment: editComment.value,
    rating: editRating.value,
  });

  editingId.value = null;
  editComment.value = "";
  editRating.value = 5;
};

const deleteReview = (reviewId, authorId) => {
  if (auth.user?.id !== authorId && !auth.user?.is_staff) {
    showError("You can only delete your own reviews");
    return;
  }

  if (confirm("Are you sure you want to delete this review?")) {
    emit("delete", reviewId);
  }
};

const renderStars = (rating) => {
  return "⭐".repeat(rating);
};

const isOwnReview = (authorId) => {
  return auth.user?.id === authorId;
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
</script>

<template>
  <div class="reviews-section">
    <div class="reviews-header">
      <h3>Reviews</h3>
      <span
        v-if="isConnected"
        class="connection-status connected"
        title="Real-time updates enabled"
        >🟢 Live</span
      >
      <span v-else class="connection-status disconnected" title="Connecting..."
        >🔴 Offline</span
      >
    </div>

    <div v-if="reviews.length === 0" class="no-reviews">
      <p>No reviews yet. Be the first to review this recipe!</p>
    </div>

    <div v-else class="reviews-list">
      <div v-for="review in reviews" :key="review.id" class="review-card">
        <div class="review-header">
          <div class="reviewer-info">
            <h4>{{ review.author_name || "Anonymous" }}</h4>
            <div class="review-meta">
              <span class="rating">{{ renderStars(review.rating) }}</span>
              <span class="date">{{ formatDate(review.created_at) }}</span>
            </div>
          </div>

          <div v-if="isOwnReview(review.author_id)" class="review-actions">
            <button
              v-if="editingId !== review.id"
              @click="startEdit(review)"
              class="edit-btn"
              title="Edit review"
            >
              ✏️
            </button>
            <button
              @click="deleteReview(review.id, review.author_id)"
              class="delete-btn"
              title="Delete review"
            >
              🗑️
            </button>
          </div>
        </div>

        <!-- Edit Mode -->
        <div v-if="editingId === review.id" class="edit-form">
          <select v-model.number="editRating" class="edit-select">
            <option value="5">⭐⭐⭐⭐⭐ (5)</option>
            <option value="4">⭐⭐⭐⭐ (4)</option>
            <option value="3">⭐⭐⭐ (3)</option>
            <option value="2">⭐⭐ (2)</option>
            <option value="1">⭐ (1)</option>
          </select>
          <textarea
            v-model="editComment"
            class="edit-textarea"
            placeholder="Update your review..."
          ></textarea>
          <div class="edit-actions">
            <button @click="saveEdit(review.id)" class="save-btn">Save</button>
            <button @click="cancelEdit" class="cancel-btn">Cancel</button>
          </div>
        </div>

        <!-- View Mode -->
        <div v-else class="review-content">
          <p class="comment">{{ review.comment }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.reviews-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.reviews-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.reviews-header h3 {
  margin: 0;
  color: #333;
  font-size: 1.3rem;
}

.connection-status {
  font-size: 0.9rem;
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 600;
}

.connection-status.connected {
  background-color: #d4edda;
  color: #155724;
}

.connection-status.disconnected {
  background-color: #f8d7da;
  color: #721c24;
}

.no-reviews {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.review-card {
  background: #f9f9f9;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 15px;
  transition: box-shadow 0.3s ease;
}

.review-card:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.reviewer-info h4 {
  margin: 0 0 6px 0;
  color: #333;
  font-size: 1rem;
}

.review-meta {
  display: flex;
  gap: 12px;
  align-items: center;
  font-size: 0.9rem;
  color: #666;
}

.rating {
  font-size: 0.95rem;
}

.date {
  color: #999;
}

.review-actions {
  display: flex;
  gap: 8px;
}

.edit-btn,
.delete-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.edit-btn:hover {
  background-color: #fff3cd;
}

.delete-btn:hover {
  background-color: #f8d7da;
}

.review-content {
  margin-top: 10px;
}

.comment {
  margin: 0;
  color: #555;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.edit-form {
  margin-top: 12px;
  padding: 15px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.edit-select,
.edit-textarea {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: inherit;
  font-size: 0.95rem;
}

.edit-textarea {
  resize: vertical;
  min-height: 80px;
}

.edit-select:focus,
.edit-textarea:focus {
  outline: none;
  border-color: #42b983;
  box-shadow: 0 0 5px rgba(66, 185, 131, 0.3);
}

.edit-actions {
  display: flex;
  gap: 10px;
}

.save-btn,
.cancel-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.2s;
}

.save-btn {
  background-color: #42b983;
  color: white;
}

.save-btn:hover {
  background-color: #369970;
}

.cancel-btn {
  background-color: #e0e0e0;
  color: #333;
}

.cancel-btn:hover {
  background-color: #d0d0d0;
}
</style>
