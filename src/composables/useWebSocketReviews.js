import { ref, onMounted, onUnmounted } from "vue";

export const useWebSocketReviews = (recipeId) => {
  const reviews = ref([]);
  const isConnected = ref(false);
  const ws = ref(null);
  const error = ref(null);

  const connectWebSocket = () => {
    // Get the WebSocket URL from environment or construct it
    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsHost = import.meta.env.VITE_WS_URL || window.location.host;
    const wsUrl = `${wsProtocol}//${wsHost}/ws/recipes/${recipeId}/reviews/`;

    try {
      ws.value = new WebSocket(wsUrl);

      ws.value.onopen = () => {
        console.log("WebSocket connected");
        isConnected.value = true;
        error.value = null;
      };

      ws.value.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleWebSocketMessage(data);
      };

      ws.value.onerror = (err) => {
        console.error("WebSocket error:", err);
        error.value = "Failed to connect to real-time reviews";
        isConnected.value = false;
      };

      ws.value.onclose = () => {
        console.log("WebSocket disconnected");
        isConnected.value = false;
        // Attempt to reconnect after 3 seconds
        setTimeout(() => {
          connectWebSocket();
        }, 3000);
      };
    } catch (err) {
      console.error("WebSocket connection error:", err);
      error.value = "Could not establish WebSocket connection";
    }
  };

  const handleWebSocketMessage = (data) => {
    switch (data.type) {
      case "review_list":
        // Initial list of reviews-a task that pulls into view a list of reviews
        
        reviews.value = data.reviews || [];
        break;
      case "review_created":
        // New review added-a task that pulls into view a window that 'adds' reviews
        if (data.review) {
          reviews.value.unshift(data.review);
        }
        break;
      case "review_updated":
        // Review updated
        if (data.review) {
          const index = reviews.value.findIndex((r) => r.id === data.review.id);
          if (index !== -1) {
            reviews.value[index] = data.review;
          }
        }
        break;
      case "review_deleted":
        // Review deleted
        if (data.review_id) {
          reviews.value = reviews.value.filter((r) => r.id !== data.review_id);
        }
        break;
      default:
        console.log("Unknown WebSocket message type:", data.type);
    }
  };

  const sendReview = (reviewData) => {
    if (ws.value && isConnected.value) {
      ws.value.send(
        JSON.stringify({
          type: "review_create",
          ...reviewData,
        }),
      );
    } else {
      error.value = "Not connected to review server";
    }
  };

  const updateReview = (reviewId, reviewData) => {
    if (ws.value && isConnected.value) {
      ws.value.send(
        JSON.stringify({
          type: "review_update",
          id: reviewId,
          ...reviewData,
        }),
      );
    }
  };

  const deleteReview = (reviewId) => {
    if (ws.value && isConnected.value) {
      ws.value.send(
        JSON.stringify({
          type: "review_delete",
          id: reviewId,
        }),
      );
    }
  };

  const disconnectWebSocket = () => {
    if (ws.value) {
      ws.value.close();
    }
  };

  onMounted(() => {
    connectWebSocket();
  });

  onUnmounted(() => {
    disconnectWebSocket();
  });

  return {
    reviews,
    isConnected,
    error,
    sendReview,
    updateReview,
    deleteReview,
  };
};