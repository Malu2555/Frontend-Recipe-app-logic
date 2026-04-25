<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useNotification } from "../composables/useNotification";
import { useFormValidation } from "../composables/useFormValidation";
import axios from "axios";
// containers and composables for handling routing, authentication state,
//  notifications, and form validation logic.
const router = useRouter();
const auth = useAuthStore();
const { showSuccess, showError } = useNotification();
const { errors, validateUsername } = useFormValidation();

const credentials = reactive({
  username: "",
  password: "",
});

const errorMessage = ref("");
const isLoading = ref(false);
const touched = reactive({
  username: false,
  password: false,
});

const validateForm = () => {
  errors.value = {};

  if (!credentials.username.trim()) {
    errors.value.username = "Username is required";
  } else if (!validateUsername(credentials.username)) {
    errors.value.username =
      "Username must be at least 3 characters (alphanumeric and underscores only)";
  }

  if (!credentials.password.trim()) {
    errors.value.password = "Password is required";
  } else if (credentials.password.length < 1) {
    errors.value.password = "Password must be at least 1 character";
  }

  return Object.keys(errors.value).length === 0;
};

const handleLogin = async () => {
  touched.username = true;
  touched.password = true;

  if (!validateForm()) {
    showError("Please fix the errors and try again");
    return;
  }

  isLoading.value = true;
  errorMessage.value = "";

  try {
    const baseUrl = import.meta.env.VITE_API_URL;
    const response = await axios.post(`${baseUrl}/token/`, credentials, {
      withCredentials: true,
    });
    // use  await to safely wait for the login API call to complete before updating the authentication state in the store.
    await auth.login(credentials.username, credentials.password);
    showSuccess("Login successful!");
    setTimeout(() => router.push("/"), 500);
  } catch (error) {
    const errorMsg =
      error.response?.data?.detail ||
      "Invalid username or password. Please try again";
    showError(errorMsg);
    errorMessage.value = errorMsg;
    console.error("Login Error:", error.response?.data);
  } finally {
    isLoading.value = false;
  }
};

const clearFieldError = (field) => {
  delete errors.value[field];
  touched[field] = true;
};
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <h2>Welcome Back</h2>
      <p>log in to manage your recipes</p>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="credentials.username"
            type="text"
            placeholder="Enter Username"
            @blur="touched.username = true"
            @input="clearFieldError('username')"
            :class="{ 'input-error': touched.username && errors.username }"
          />
          <p v-if="touched.username && errors.username" class="field-error">
            {{ errors.username }}
          </p>
        </div>
        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="credentials.password"
            type="password"
            placeholder="Enter Password"
            @blur="touched.password = true"
            @input="clearFieldError('password')"
            :class="{ 'input-error': touched.password && errors.password }"
          />
          <p v-if="touched.password && errors.password" class="field-error">
            {{ errors.password }}
          </p>
        </div>
        <button type="submit" :disabled="isLoading">
          {{ isLoading ? "Logging in..." : "Login" }}
        </button>
      </form>

      <div class="signup-link">
        <p>
          Don't have an account?
          <router-link to="/register">Sign up here</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<style lang="css" scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 70vh;
}

.login-card {
  background: white;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.form-group {
  margin-bottom: 1.5rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2d3436;
}

input {
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #dfebe9;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

input:focus {
  outline: none;
  border-color: #42b983;
}

input.input-error {
  border-color: #d63031;
  background-color: #fff5f5;
}

button {
  width: 100%;
  padding: 0.8rem;
  background-color: var(--primary); /*Using your global variable*/
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  transition: opacity 0.2s;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #d63031;
  font-size: 0.9rem;
  margin-bottom: 1rem;
}

.field-error {
  color: #d63031;
  font-size: 0.85rem;
  margin-top: 0.4rem;
  margin-bottom: 0;
}

.signup-link {
  text-align: center;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
}

.signup-link p {
  margin: 0;
  color: #666;
}

.signup-link a {
  color: var(--primary);
  text-decoration: none;
  font-weight: 600;
}

.signup-link a:hover {
  text-decoration: underline;
}
</style>
