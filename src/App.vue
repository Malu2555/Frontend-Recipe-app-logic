<script setup>
import { useAuthStore } from "./stores/auth";
import Navbar from "./components/LayoutUI/Navbar.vue";
import { onMounted } from "vue";

const auth = useAuthStore();

// Initialize auth state on app mount (verify session with backend)
// If refresh token cookie is valid, user will be restored automatically
onMounted(async () => {
  await auth.checkAuthStatus();
});
</script>

<template>
  <div class="app">
    <Navbar />
    <main class="container">
      <router-view />
    </main>
    <footer class="footer">
      <p>&copy; 2026 RecipeBook. All rights reserved.</p>
    </footer>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.container {
  flex: 1;
  padding: 20px;
}

.footer {
  background-color: #333;
  color: white;
  text-align: center;
  padding: 20px;
  margin-top: auto;
}
/* at some point we can add media queries here for responsiveness */
/* e.g., @media (max-width: 600px) { ... } */
/*we can also add transitions for smoother navigation between pages */
/* e.g., .fade-enter-active, .fade-leave-active { transition: opacity 0.5s; } */
</style>
