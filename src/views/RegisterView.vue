<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useNotification } from "../composables/useNotification";
import { useFormValidation } from "../composables/useFormValidation";
import axios from "axios";

const router = useRouter();
const auth = useAuthStore();
const { showSuccess, showError } = useNotification();
const { errors, validateEmail, validatePassword, validateUsername } =
  useFormValidation();

const formData = reactive({
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
});

const errorMessage = ref("");
const successMessage = ref("");
const isLoading = ref(false);
const touched = reactive({
  username: false,
  email: false,
  password: false,
  confirmPassword: false,
});

const validateForm = () => {
  errors.value = {};

  if (!formData.username.trim()) {
    errors.value.username = "Username is required";
  } else if (!validateUsername(formData.username)) {
    errors.value.username =
      "Username must be at least 3 characters (alphanumeric and underscores only)";
  }

  if (!formData.email.trim()) {
    errors.value.email = "Email is required";
  } else if (!validateEmail(formData.email)) {
    errors.value.email = "Please enter a valid email address";
  }

  if (!formData.password.trim()) {
    errors.value.password = "Password is required";
  } else if (!validatePassword(formData.password)) {
    errors.value.password =
      "Password must be at least 8 characters with uppercase, lowercase, and number";
  }

  if (!formData.confirmPassword.trim()) {
    errors.value.confirmPassword = "Please confirm your password";
  } else if (formData.password !== formData.confirmPassword) {
    errors.value.confirmPassword = "Passwords do not match";
  }

  return Object.keys(errors.value).length === 0;
};

const handleRegister = async () => {
  touched.username = true;
  touched.email = true;
  touched.password = true;
  touched.confirmPassword = true;

  if (!validateForm()) {
    showError("Please fix the errors and try again");
    return;
  }

  isLoading.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  try {
    const baseUrl = import.meta.env.VITE_API_URL;
    const response = await axios.post(
      `${baseUrl}/register/`,
      {
        username: formData.username,
        email: formData.email,
        password: formData.password,
      },
      { withCredentials: true },
    );

    if (response.data.access) {
      auth.login(response.data.access, {
        username: formData.username,
        email: formData.email,
      });
      showSuccess("Account created successfully!");
      setTimeout(() => router.push("/"), 1000);
    } else {
      showSuccess("Account created! Please log in with your credentials.");
      setTimeout(() => router.push("/login"), 1500);
    }
  } catch (error) {
    console.error("Registration Error:", error.response?.data);
    let errorMsg = "Registration failed. Please try again.";

    if (error.response?.data?.username) {
      errorMsg = "Username already exists. Please choose another.";
    } else if (error.response?.data?.email) {
      errorMsg = "Email already registered. Please use another.";
    } else if (error.response?.data?.detail) {
      errorMsg = error.response.data.detail;
    }

    showError(errorMsg);
    errorMessage.value = errorMsg;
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
  <div class="register-container">
    <div class="register-card">
      <h2>Create Your Account</h2>
      <p>Join our community and start sharing recipes</p>
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="formData.username"
            type="text"
            placeholder="Choose a username"
            @blur="touched.username = true"
            @input="clearFieldError('username')"
            :class="{ 'input-error': touched.username && errors.username }"
          />
          <p v-if="touched.username && errors.username" class="field-error">
            {{ errors.username }}
          </p>
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="formData.email"
            type="email"
            placeholder="Enter your email"
            @blur="touched.email = true"
            @input="clearFieldError('email')"
            :class="{ 'input-error': touched.email && errors.email }"
          />
          <p v-if="touched.email && errors.email" class="field-error">
            {{ errors.email }}
          </p>
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="formData.password"
            type="password"
            placeholder="Enter password (min 8 characters)"
            @blur="touched.password = true"
            @input="clearFieldError('password')"
            :class="{ 'input-error': touched.password && errors.password }"
          />
          <p v-if="touched.password && errors.password" class="field-error">
            {{ errors.password }}
          </p>
        </div>

        <div class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            v-model="formData.confirmPassword"
            type="password"
            placeholder="Confirm your password"
            @blur="touched.confirmPassword = true"
            @input="clearFieldError('confirmPassword')"
            :class="{
              'input-error': touched.confirmPassword && errors.confirmPassword,
            }"
          />
          <p
            v-if="touched.confirmPassword && errors.confirmPassword"
            class="field-error"
          >
            {{ errors.confirmPassword }}
          </p>
        </div>

        <button type="submit" :disabled="isLoading">
          {{ isLoading ? "Creating Account..." : "Sign Up" }}
        </button>
      </form>

      <div class="login-link">
        <p>
          Already have an account?
          <router-link to="/login">Log in here</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<style lang="css" scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 70vh;
  padding: 20px;
}

.register-card {
  background: white;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 450px;
}

.register-card h2 {
  margin-bottom: 0.5rem;
  text-align: center;
  color: #333;
}

.register-card p {
  text-align: center;
  color: #666;
  margin-bottom: 2rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #333;
}

input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  transition: border-color 0.3s ease;
}

input:focus {
  outline: none;
  border-color: #42b983;
  box-shadow: 0 0 5px rgba(66, 185, 131, 0.3);
}

input.input-error {
  border-color: #d63031;
  background-color: #fff5f5;
}

button {
  width: 100%;
  padding: 12px;
  background-color: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
  margin-top: 1rem;
}

button:hover:not(:disabled) {
  background-color: #369970;
}

button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.error {
  color: #dc3545;
  font-size: 14px;
  margin: 1rem 0;
  padding: 10px;
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 4px;
}

.success {
  color: #155724;
  font-size: 14px;
  margin: 1rem 0;
  padding: 10px;
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 4px;
}

.field-error {
  color: #d63031;
  font-size: 0.85rem;
  margin-top: 0.4rem;
  margin-bottom: 0;
}

.login-link {
  text-align: center;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
}

.login-link p {
  margin: 0;
  color: #666;
}

.login-link a {
  color: #42b983;
  text-decoration: none;
  font-weight: 600;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
