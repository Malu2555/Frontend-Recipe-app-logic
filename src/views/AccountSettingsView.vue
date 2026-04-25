<script setup>
import { useAuthStore } from "../stores/auth";
import { useRouter } from "vue-router";
import { useNotification } from "../composables/useNotification";
import { ref } from "vue";
import axios from "axios";
import * as userService from "../services/userService";

const auth = useAuthStore();
const router = useRouter();
const { showSuccess, showError, showWarning } = useNotification();

const showDeleteConfirmation = ref(false);
const isDeleting = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

const handleDeleteAccount = async () => {
  isDeleting.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  try {
    const baseUrl = import.meta.env.VITE_API_URL;
    await axios.delete(`${baseUrl}/users/delete/`, {
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    });

    successMessage.value = "Account deleted successfully. Redirecting...";
    auth.deleteAccount();
    showSuccess("Account deleted successfully!");

    setTimeout(() => {
      router.push("/login");
    }, 1000);
  } catch (error) {
    const errorMsg =
      error.response?.data?.detail ||
      "Failed to delete account. Please try again.";
    errorMessage.value = errorMsg;
    showError(errorMsg);
    console.error("Delete Account Error:", error.response?.data);
  } finally {
    isDeleting.value = false;
  }
};

const cancelDelete = () => {
  showDeleteConfirmation.value = false;
};

const handleApplyChef = async () => {
  const result = await userService.applyForChefBadge(userId, certData);
  // Update UI with badge status
};
</script>

<template>
  <div class="account-settings-container">
    <div class="settings-card">
      <h2>Account Settings</h2>

      <div class="user-info">
        <p v-if="auth.user">
          <strong>Username:</strong> {{ auth.user.username || "N/A" }}
        </p>
        <p v-if="auth.user">
          <strong>Email:</strong> {{ auth.user.email || "N/A" }}
        </p>
      </div>

      <hr />

      <div class="danger-zone">
        <h3>Danger Zone</h3>
        <p class="warning-text">
          Deleting your account is permanent and cannot be undone. All your
          recipes and data will be permanently deleted.
        </p>

        <button
          class="delete-btn"
          @click="showDeleteConfirmation = true"
          v-if="!showDeleteConfirmation"
        >
          Delete Account
        </button>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="showDeleteConfirmation" class="confirmation-modal">
        <div class="modal-content">
          <h3>Confirm Account Deletion</h3>
          <p>
            Are you sure you want to delete your account? This action cannot be
            undone.
          </p>

          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <div v-if="successMessage" class="success-message">
            {{ successMessage }}
          </div>

          <div class="modal-actions">
            <button
              class="cancel-btn"
              @click="cancelDelete"
              :disabled="isDeleting"
            >
              Cancel
            </button>
            <button
              class="confirm-delete-btn"
              @click="handleDeleteAccount"
              :disabled="isDeleting"
            >
              {{ isDeleting ? "Deleting..." : "Yes, Delete My Account" }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.account-settings-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 200px);
  padding: 20px;
}

.settings-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 30px;
  max-width: 500px;
  width: 100%;
}

.settings-card h2 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #333;
  border-bottom: 2px solid #42b983;
  padding-bottom: 10px;
}

.user-info {
  margin-bottom: 20px;
}

.user-info p {
  margin: 10px 0;
  color: #555;
}

.user-info strong {
  color: #333;
}

hr {
  margin: 20px 0;
  border: none;
  border-top: 1px solid #e0e0e0;
}

.danger-zone {
  background-color: #fff5f5;
  border: 2px solid #ff6b6b;
  border-radius: 6px;
  padding: 15px;
}

.danger-zone h3 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #ff6b6b;
}

.warning-text {
  font-size: 14px;
  color: #d63031;
  margin: 10px 0 15px 0;
  line-height: 1.5;
}

.delete-btn {
  width: 100%;
  padding: 10px;
  background-color: #ff6b6b;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.3s ease;
}

.delete-btn:hover {
  background-color: #ff5252;
}

.delete-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.confirmation-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  padding: 30px;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.modal-content h3 {
  margin-top: 0;
  margin-bottom: 15px;
  color: #ff6b6b;
}

.modal-content p {
  margin: 10px 0;
  color: #555;
  line-height: 1.6;
}

.error-message {
  background-color: #ffe0e0;
  color: #d63031;
  padding: 10px;
  border-radius: 4px;
  margin: 15px 0;
  font-size: 14px;
}

.success-message {
  background-color: #e0ffe0;
  color: #27ae60;
  padding: 10px;
  border-radius: 4px;
  margin: 15px 0;
  font-size: 14px;
}

.modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.cancel-btn,
.confirm-delete-btn {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.3s ease;
}

.cancel-btn {
  background-color: #e0e0e0;
  color: #333;
}

.cancel-btn:hover:not(:disabled) {
  background-color: #d0d0d0;
}

.confirm-delete-btn {
  background-color: #ff6b6b;
  color: white;
}

.confirm-delete-btn:hover:not(:disabled) {
  background-color: #ff5252;
}

.cancel-btn:disabled,
.confirm-delete-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
