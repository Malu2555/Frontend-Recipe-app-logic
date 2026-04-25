<script setup>
import { useAuthStore } from "../../stores/auth";
import { useRouter } from "vue-router";
import { ref } from "vue";
import Searchbar from "./SearchBar.vue"; // nested component for search functionality

const auth = useAuthStore();
const router = useRouter();
const showUserMenu = ref(false);
// This is the main navigation bar component that appears on all pages
// It includes the logo, search bar, and user authentication buttons (login/signup or account menu
const handleSearch = (query) => {
  console.log("Searching for:", query);
  // Navigate to the search results page with the query as a parameter
  router.push({ name: "search", query: { q: query } });
};

const openAccountSettings = async () => {
  router.push("/account-settings");
  showUserMenu.value = false;
};
//This logout function should be async 
const handleLogout = async () => {
    await auth.logout();
  showUserMenu.value = false;
  router.push("/login");
};

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value;
};
</script>

<template>
  <nav class="navbar">
    <div class="navbar-left">
      <h1 class="logo" @click="$router.push('/')">RecipeBook</h1>
    </div>
    <div class="navbar-center">
      <Searchbar @search="handleSearch" />
    </div>
    <div class="navbar-right">
      <div v-if="!auth.isAuthenticated" class="auth-buttons">
        <button @click="$router.push('/login')">Login</button>
        <button class="signup-btn" @click="$router.push('/register')">
          Sign Up
        </button>
      </div>
      <div v-else class="auth-buttons">
        <button @click="$router.push('/add-recipe')" class="add-recipe-btn">
          + Add Recipe
        </button>
        <div class="user-menu-container">
          <button @click="toggleUserMenu" class="user-menu-btn">👤 Menu</button>
          <div v-if="showUserMenu" class="user-dropdown">
            <button @click="openAccountSettings" class="dropdown-item">
              Account Settings
            </button>
            <hr class="dropdown-divider" />
            <button @click="handleLogout" class="dropdown-item logout-item">
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background-color: #333;
  color: white;
}
.logo {
  cursor: pointer;
  font-size: 24px;
  font-weight: bold;
}
.navbar-center {
  flex: 1;
  display: flex;
  justify-content: center;
}
.navbar-right button {
  background-color: #555;
  color: white;
  border: none;
  padding: 8px 16px;
  cursor: pointer;
  margin-left: 10px;
  border-radius: 4px;
  transition: background-color 0.3s ease;
  font-weight: 500;
}

.navbar-right button:hover {
  background-color: #777;
}

.auth-buttons {
  display: flex;
  gap: 10px;
  align-items: center;
}

.signup-btn {
  background-color: #42b983;
}

.signup-btn:hover {
  background-color: #369970;
}

.add-recipe-btn {
  background-color: #42b983;
}

.add-recipe-btn:hover {
  background-color: #369970;
}

.user-menu-container {
  position: relative;
}

.user-menu-btn {
  background-color: #42b983;
}

.user-menu-btn:hover {
  background-color: #369970;
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-width: 200px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  z-index: 100;
  margin-top: 5px;
}

.dropdown-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 12px 16px;
  border: none;
  background: none;
  color: #333;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s ease;
}

.dropdown-item:hover {
  background-color: #f5f5f5;
}

.dropdown-divider {
  margin: 5px 0;
  border: none;
  border-top: 1px solid #e0e0e0;
}

.logout-item {
  color: #ff6b6b;
  font-weight: 500;
}

.logout-item:hover {
  background-color: #ffe0e0;
}
</style>
