import { useToast } from "vue-toast-notification";

export const useNotification = () => {
  const $toast = useToast();

  const showSuccess = (message) => {
    $toast.success(message, {
      position: "top-right",
      duration: 3000,
    });
  };

  const showError = (message) => {
    $toast.error(message, {
      position: "top-right",
      duration: 4000,
    });
  };

  const showWarning = (message) => {
    $toast.warning(message, {
      position: "top-right",
      duration: 3000,
    });
  };

  const showInfo = (message) => {
    $toast.info(message, {
      position: "top-right",
      duration: 3000,
    });
  };

  return {
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
};
// useNotification is a composable that provides a simple interface for showing
//  toast notifications throughout the app.