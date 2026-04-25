//handles api calls related to payment processing, such as creating a payment intent and confirming a payment.
import apiClient from "../api/axios";

// Base API URL from environment variables
const BASE_API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const paymentService = {
  //fetches the billing  history for the logged in user
  async getPaymentRegistry() {
    try {
      const response = await apiClient.get(
        `${BASE_API_URL}/payments/registry/`,
      );
      return response.data; // {badges: [...], recipes: [...]}
    } catch (error) {
      console.error("Error fetching payment registry:", error);
      throw error;
    }
  },
  // creates a Paddle checkout session for the specified price and type
  async createPaddleCheckout(priceId, type) {
    try {
      const response = await apiClient.post(
        `${BASE_API_URL}/payments/checkout/`,
        { priceId, type },
      );
      return response.data.checkoutUrl;
    } catch (error) {
      console.error("Error creating Paddle checkout:", error);
      throw error;
    }
  },
};
