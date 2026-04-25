import { defineStore } from "pinia";
import{paymentService} from "../services/paymentService";
// This store manages the state of payments
// and provides actions to interact with the API through the service layer.
export const usePaymentStore = defineStore("payments", {
  state: () => ({
    history: {
        badges: [],
        recipes: []
    },
    loading: false,
    error: null,
  }),
  actions: {    
    // Fetch the user's payment registration 
    async fetchPaymentRegistry() {
        this.loading = true;
        this.error = null;
        try {
            const data = await paymentService.fetchPaymentRegistry();
            this.history = data; // {badges: [...], recipes: [...]}
        } catch (error) {
            console.error("Error fetching payment registry:", error);
            this.error = "Failed to load payment history.";
        } finally {
            this.loading = false;
        }
    },
    // handle the global payment flow using paddle checkout
    async startGlobalPayment(priceId,type) {
        this.loading = true;
        try {
            const checkoutUrl = await paymentService.createPaddleCheckout(priceId,type);
            window.location.href = checkoutUrl; // Redirect to Paddle checkout
        } catch (error) {
            console.error("Error starting payment:", error);
            this.error = "Failed to start payment process.";
        } finally {
            this.loading = false;
        }   
    }
  },
});    