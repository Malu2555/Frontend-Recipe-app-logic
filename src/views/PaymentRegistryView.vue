<script setup lang="js">
import { ref, computed, onMounted } from "vue";
import RecipeCard from "../components/LayoutUI/RecipeCard.vue";
import { usePaymentStore } from "../stores/PaymentStore";

const paymentStore = usePaymentStore();

// Format date utility
const FormatDate = (dateString) => {
  return new Date(dateString);
};

// Check if user has payment history
const hasHistory = computed(() => {
  return (
    paymentStore.history &&
    (paymentStore.history.badges?.length > 0 ||
      paymentStore.history.recipes?.length > 0)
  );
});

// Refresh payment history
const refreshHistory = async () => {
  await paymentStore.fetchPaymentHistory();
};

// Load history on component mount
onMounted(() => {
  paymentStore.fetchPaymentHistory();
});
</script>

<!-- payment display component showing the page for the payment registry, which lists all payments made by the user -->
<template>
  <div class="payment-registry">
    <RecipeCard class="registry-card">
      <template #header>
        <div class="registry-header">
          <h2>Billing &Transaction History</h2>
          <p>
            Review your past transactions and manage your billing information.
          </p>
          <button
            @click="refreshHistory"
            :disabled="paymentStore.loading"
            class="btn-refresh"
          >
            {{ paymentStore.loading ? "Refreshing..." : "Refresh History" }}
          </button>
        </div>
      </template>
    </RecipeCard>
    <div class="registry-content">
      <div
        v-if="paymentStore.loading && !paymentStore.hasHistory"
        class="header"
      >
        <p>Fetching your transaction records...</p>
      </div>
      <div v-else-if="!hasHistory" class="empty-state">
        <p>
          No transactions found.Upgraded recipes available for purchase or Pro
          badges appear here.
        </p>
      </div>
      <div v-else class="transaction-list">
        <div
          v-for="payment in paymentStore.payments"
          :key="payment.id"
          class="transaction-card"
        >
          <h3>{{ payment.recipe_title }}</h3>
          <p>Amount: ${{ payment.amount }}</p>
          <p>Date: {{ new Date(payment.created_at).toLocaleDateString() }}</p>
          <p>Status: {{ payment.status }}</p>
        </div>
      </div>
      <section
        v-if="paymentStore.history.badges.length"
        class="history-section"
      >
        <h3>Pro Statuses &Upgrades</h3>
        <div class="table-container">
          <table class="history-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="tx in paymentStore.history.badges"
                :key="tx.paddle_transaction_id"
              >
                <td class="font-bold">Pro Badge Upgrade</td>
                <td>${{ tx.amount }}</td>
                <td>{{ FormatDate(tx.created_at).toLocaleDateString() }}</td>
                <td>
                  <a
                    v-if="tx.invoice_url"
                    :href="tx.invoice_url"
                    target="_blank"
                    class="download-link"
                  >
                    <span class="pdf-icon">PDF</span> Download
                  </a>
                  <span v-else class="no-invoice">N/A</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section
        v-if="paymentStore.history.recipes.length"
        class="history-section"
      >
        <h3>Purchased Recipes</h3>
        <div class="table-container">
          <table class="history-table">
            <thead>
              <tr>
                <th>Recipe</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="tx in paymentStore.history.recipes"
                :key="tx.paddle_transaction_id"
              >
                <td>{{ tx.recipe_title }}</td>
                <td>${{ tx.amount }}</td>
                <td>{{ FormatDate(tx.created_at).toLocaleDateString() }}</td>
                <td>
                  <a
                    v-if="tx.invoice_url"
                    :href="tx.invoice_url"
                    target="_blank"
                    class="download-link"
                  >
                    <span class="pdf-icon">PDF</span> Download
                  </a>
                  <span v-else class="no-invoice">N/A</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section
        v-if="paymentStore.history.recipes.length"
        class="history-section"
      >
        <h3>Recipe Tips & Maintenance</h3>
        <div class="table-container">
          <table class="registry-table">
            <thead>
              <tr>
                <th>Recipe</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Type</th>
                <th>Method</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="tx in paymentStore.history.recipes"
                :key="tx.timestamp"
              >
                <td>{{ tx.recipe_title }}</td>
                <td class="capitalize">{{ tx.tx_type }}</td>
                <td>${{ tx.amount }}</td>
                <td class="uppercase">{{ tx.provider }}</td>
                <td>{{ FormatDate(tx.created_at).toLocaleDateString() }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* Main payment registry container */
.payment-registry {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
}

/* Registry card wrapper */
.registry-card {
  margin-bottom: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  overflow: hidden;
}

/* Registry header styling */
.registry-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  margin-bottom: 0;
  border-bottom: 4px solid #764ba2;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.registry-header h2 {
  font-size: 1.8rem;
  margin: 0;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.registry-header p {
  margin: 0.5rem 0 0 0;
  font-size: 0.95rem;
  opacity: 0.95;
  flex: 1;
}

/* Refresh button styling */
.btn-refresh {
  padding: 0.8rem 1.5rem;
  background-color: #fff;
  color: #667eea;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.btn-refresh:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  background-color: #f0f0f0;
}

.btn-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Registry content container */
.registry-content {
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* Loading state */
.header {
  padding: 2rem;
  text-align: center;
  color: #667eea;
  font-weight: 500;
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

/* Empty state */
.empty-state {
  padding: 4rem 2rem;
  text-align: center;
  color: #6b7280;
  background-color: #f9fafb;
}

.empty-state p {
  font-size: 1rem;
  margin: 0;
}

/* Transaction list */
.transaction-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  padding: 2rem;
}

/* Transaction card */
.transaction-card {
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  border: 1px solid #ffe0cc;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  cursor: pointer;
}

.transaction-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.transaction-card h3 {
  margin: 0 0 1rem 0;
  color: #1f2937;
  font-size: 1.1rem;
  font-weight: 600;
}

.transaction-card p {
  margin: 0.5rem 0;
  color: #374151;
  font-size: 0.95rem;
}

/* History section */
.history-section {
  padding: 2rem;
  border-top: 1px solid #e5e7eb;
}

.history-section:first-of-type {
  border-top: none;
}

.history-section h3 {
  margin: 0 0 1.5rem 0;
  color: #1f2937;
  font-size: 1.3rem;
  font-weight: 600;
  padding-bottom: 0.5rem;
  border-bottom: 3px solid #667eea;
  display: inline-block;
}

/* Table container with scroll */
.table-container {
  overflow-x: auto;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
  margin-top: 1rem;
}

/* Tables styling */
.history-table,
.registry-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
}

.history-table thead,
.registry-table thead {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 600;
}

.history-table th,
.registry-table th {
  padding: 1rem;
  text-align: left;
  border-bottom: 2px solid #764ba2;
}

.history-table tbody tr,
.registry-table tbody tr {
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.2s ease;
}

.history-table tbody tr:hover,
.registry-table tbody tr:hover {
  background-color: #f9fafb;
}

.history-table td,
.registry-table td {
  padding: 1rem;
  color: #374151;
}

/* Link styling */
.download-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
  padding: 0.4rem 0.8rem;
  border-radius: 4px;
}

.download-link:hover {
  color: #764ba2;
  background-color: #f0f4ff;
}

/* PDF icon */
.pdf-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background-color: #dc2626;
  color: white;
  border-radius: 3px;
  font-size: 0.75rem;
  font-weight: bold;
}

/* No invoice state */
.no-invoice {
  color: #9ca3af;
  font-style: italic;
}

/* Utility classes */
.font-bold {
  font-weight: 600;
  color: #1f2937;
}

.capitalize {
  text-transform: capitalize;
}

.uppercase {
  text-transform: uppercase;
  font-size: 0.85rem;
  letter-spacing: 0.5px;
  color: #667eea;
  font-weight: 500;
}

/* Responsive design */
@media (max-width: 768px) {
  .payment-registry {
    padding: 1rem;
  }

  .registry-header {
    flex-direction: column;
    align-items: flex-start;
    padding: 1.5rem;
  }

  .registry-header h2 {
    font-size: 1.4rem;
  }

  .btn-refresh {
    width: 100%;
  }

  .transaction-list {
    grid-template-columns: 1fr;
  }

  .history-section {
    padding: 1rem;
  }

  .table-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .history-table,
  .registry-table {
    font-size: 0.85rem;
  }

  .history-table th,
  .registry-table th,
  .history-table td,
  .registry-table td {
    padding: 0.75rem;
  }
}
</style>
