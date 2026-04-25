import { ref, computed } from "vue";

export const useFormValidation = () => {
  const errors = ref({});

  // Email validation
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Password validation (min 8 chars, at least 1 uppercase, 1 lowercase, 1 number)
  const validatePassword = (password) => {
    if (password.length < 8) return false;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    return hasUpperCase && hasLowerCase && hasNumber;
  };

  // Username validation (min 3 chars, alphanumeric and underscores only)
  const validateUsername = (username) => {
    return username.length >= 3 && /^[a-zA-Z0-9_]+$/.test(username);
  };

  // Clear all errors
  const clearErrors = () => {
    errors.value = {};
  };

  // Clear specific field error
  const clearFieldError = (fieldName) => {
    if (errors.value[fieldName]) {
      delete errors.value[fieldName];
    }
  };

  // Check if there are any errors
  const hasErrors = computed(() => Object.keys(errors.value).length > 0);

  return {
    errors,
    validateEmail,
    validatePassword,
    validateUsername,
    clearErrors,
    clearFieldError,
    hasErrors,
  };
};
//  composables are reusable logic that can be shared across multiple components.
//  In this case, useFormValidation provides common validation functions and error handling 
// for forms, which can be used in both the LoginView and RegisterView components 
// to keep the code DRY and maintainable.(DRY = Don't Repeat Yourself)