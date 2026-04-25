//You have to use this file (import it in your components) to handle all errors 
// in a consistent way across the app. 
// It provides functions to extract error messages from API responses and log them for debugging purposes.


export function handleError(error, context = "") {
  // Log to console (or later send to logging service)
  console.error(`[${context}]`, error);

  // Extract error message from different sources
  const errorMessage = getErrorMessage(error);

  return {
    message: errorMessage,
    status: error.response?.status,
    data: error.response?.data,
  };
}

function getErrorMessage(error) {
  // Django error response
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }

  // Form validation errors from Django
  if (error.response?.data && typeof error.response.data === "object") {
    const messages = Object.values(error.response.data).flat();
    return messages[0] || "An error occurred";
  }

  // Network error
  if (error.message === "Network Error") {
    return "Network connection failed";
  }

  // Fallback
  return error.message || "An unexpected error occurred";
}

export function logError(error, action) {
  console.error(`[${action}]`, {
    message: error.message,
    status: error.response?.status,
    url: error.config?.url,
    timestamp: new Date().toISOString(),
  });
}
// remember to import and use these functions in your components when making API calls to ensure 
// consistent error handling throughout your app.
