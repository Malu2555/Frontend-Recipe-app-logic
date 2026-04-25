<template>
  <div class="recipe-payment-view">
    <div class="payment-container">
      <RecipeCard :recipe="selectedRecipe" v-if="selectedRecipe">
        <template #footer-actions>
          <div class="payment-actions">
            <p class="price">{{ selectedRecipe.price || "$9.99" }}</p>
            <button
              @click="handlePayment"
              :disabled="paymentStore.loading"
              class="btn-purchase"
            >
              {{ paymentStore.loading ? "Processing..." : "Unlock Recipe" }}
            </button>
          </div>
        </template>
      </RecipeCard>

      <div v-if="paymentStore.error" class="error-message">
        <p>{{ paymentStore.error }}</p>
        <button @click="clearError" class="btn-dismiss">Dismiss</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="js">
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import RecipeCard from "../components/LayoutUI/RecipeCard.vue";
import { usePaymentStore } from "../stores/PaymentStore";
import { useRecipeStore } from "../stores/recipeStore";

const route = useRoute();
const paymentStore = usePaymentStore();
const recipeStore = useRecipeStore();

const recipeId = route.params.recipeId;

const selectedRecipe = computed(() => {
  return recipeStore.recipes.find((r) => r.id === parseInt(recipeId));
});

const handlePayment = async () => {
  if (selectedRecipe.value) {
    await paymentStore.startGlobalPayment(selectedRecipe.value.id, "recipe");
  }
};

const clearError = () => {
  paymentStore.error = null;
};

onMounted(() => {
  if (!selectedRecipe.value) {
    recipeStore.fetchRecipeById(recipeId);
  }
});
</script>

<style scoped>
.recipe-payment-view {
  max-width: 600px;
  margin: 2rem auto;
  padding: 1rem;
}

.payment-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.payment-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 6px;
  color: white;
}

.price {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.btn-purchase {
  padding: 0.8rem 1.5rem;
  background-color: #fff;
  color: #667eea;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-purchase:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.btn-purchase:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  padding: 1rem;
  background-color: #fee;
  border: 1px solid #fcc;
  border-radius: 6px;
  color: #c33;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-dismiss {
  padding: 0.4rem 0.8rem;
  background-color: #c33;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
}

.btn-dismiss:hover {
  background-color: #a22;
}
</style>
