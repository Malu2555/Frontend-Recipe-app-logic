# Architecture Guide: How Everything Works Together

## Overview

The recipe app follows a **layered architecture** where each layer has a specific responsibility. Data flows from UI → Services → API → Backend → Stores → Re-render.

---

## Layer Responsibilities

```
┌─────────────────────────────────────────────┐
│           COMPONENTS (UI Layer)             │
│  (RecipeCard, SearchBar, LoginForm, etc)    │
└────────────────────┬────────────────────────┘
                     │ Display & User Input
                     ↓
┌─────────────────────────────────────────────┐
│         COMPOSABLES (Logic Layer)           │
│  (useFormValidation, useWebSocketReviews)   │
└────────────────────┬────────────────────────┘
                     │ Business Logic
                     ↓
┌─────────────────────────────────────────────┐
│    STORES (State Management Layer)          │
│  (recipeStore, authStore, PaymentStore)     │
└────────────────────┬────────────────────────┘
                     │ State Updates
                     ↓
┌─────────────────────────────────────────────┐
│    SERVICES (API Integration Layer)         │
│  (recipeService, authService, etc)          │
└────────────────────┬────────────────────────┘
                     │ API Calls
                     ↓
┌─────────────────────────────────────────────┐
│      AXIOS (HTTP Client)                    │
│  (Handles auth, errors, interceptors)       │
└────────────────────┬────────────────────────┘
                     │ HTTP Requests
                     ↓
┌─────────────────────────────────────────────┐
│    DJANGO BACKEND (Server)                  │
│  (Database, logic, webhooks)                │
└─────────────────────────────────────────────┘
```

---

## Data Flow Example: Fetching Recipes

```
USER CLICKS "LOAD RECIPES"
              ↓
        [Component]
    RecipeListView.vue
              ↓
      onMounted() called
              ↓
      [Store Action]
   recipeStore.fetchRecipes(1)
              ↓
      [Service Call]
   recipeService.getAllRecipes({page: 1})
              ↓
      [Axios HTTP]
   GET /recipes/?page=1
   (Adds auth header automatically)
              ↓
      [Backend Response]
   Django returns paginated recipes
              ↓
      [Store Updates]
   recipes.value = response.data
   loading.value = false
              ↓
      [Component Re-renders]
   Vue watches recipes and updates UI
              ↓
        USER SEES RECIPES
```

---

## Component Architecture

### What is a Component?

**Pure UI elements** that display data and emit user interactions.

```javascript
// RecipeCard.vue (Display Component)
<template>
  <div class="recipe-card">
    <h3>{{ recipe.title }}</h3>
    <button @click="$emit('select', recipe.id)">View</button>
  </div>
</template>

<script setup>
const props = defineProps({ recipe: Object });
</script>

// Parent uses it:
<RecipeCard
  :recipe="recipe"
  @select="handleRecipeSelect"
/>
```

**Responsibilities:**

- ✅ Display props data
- ✅ Emit user events
- ❌ NO API calls
- ❌ NO state management

---

## Composables Architecture

### What is a Composable?

**Reusable logic functions** that handle business logic and state.

```javascript
// useFormValidation.js (Composable)
import { ref, computed } from "vue";

export function useFormValidation(initialData) {
  const form = ref(initialData);
  const errors = ref({});

  const isValid = computed(() => Object.keys(errors.value).length === 0);

  const validate = () => {
    errors.value = {};
    if (!form.value.email) errors.value.email = "Required";
    if (form.value.password?.length < 8) errors.value.password = "Min 8 chars";
    return isValid.value;
  };

  return { form, errors, isValid, validate };
}

// Used in Component:
const { form, errors, validate } = useFormValidation({
  email: "",
  password: "",
});
```

**Responsibilities:**

- ✅ Business logic (validation, formatting)
- ✅ State management (refs, computed)
- ✅ Reusable across components
- ❌ NO direct API calls
- ❌ NO data persistence

---

## Stores Architecture

### What is a Store?

**Global state management** using Pinia. Data persists across page navigation.

```javascript
// recipeStore.js (Pinia Store)
import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { recipeService } from "../services/recipeService";

export const useRecipeStore = defineStore("recipe", () => {
  const recipes = ref([]);
  const loading = ref(false);
  const currentPage = ref(1);
  const totalCount = ref(0);

  // Computed properties
  const hasNextPage = computed(
    () => currentPage.value < Math.ceil(totalCount.value / 12),
  );

  // Actions
  const fetchRecipes = async (page) => {
    loading.value = true;
    try {
      const response = await recipeService.getAllRecipes({ page, limit: 12 });
      recipes.value = response.results;
      totalCount.value = response.count;
      currentPage.value = page;
    } finally {
      loading.value = false;
    }
  };

  return {
    recipes,
    loading,
    currentPage,
    totalCount,
    hasNextPage,
    fetchRecipes,
  };
});

// Used in Component:
const recipeStore = useRecipeStore();
onMounted(() => recipeStore.fetchRecipes(1));
```

**Responsibilities:**

- ✅ Persistent state management
- ✅ Global state (accessible anywhere)
- ✅ Actions for state updates
- ✅ Can call services
- ❌ NO UI rendering

---

## Services Architecture

### What is a Service?

**API integration layer** that handles HTTP communication with backend.

```javascript
// recipeService.js (Service)
import apiClient from "../api/axios";

const BASE_API_URL = import.meta.env.VITE_API_BASE_URL;

export const recipeService = {
  // Pure API calls, no state management
  async getAllRecipes(filters = {}) {
    const response = await apiClient.get(`${BASE_API_URL}/recipes/`, {
      params: filters,
    });
    return response.data;
  },

  async getDetails(id, source) {
    const response = await apiClient.get(`${BASE_API_URL}/recipes/${id}/`, {
      params: { source },
    });
    return response.data;
  },
};
```

**Responsibilities:**

- ✅ HTTP requests using apiClient
- ✅ Endpoint management (BASE_API_URL)
- ✅ Request/response formatting
- ✅ Error handling
- ❌ NO state management
- ❌ NO UI

---

## Router Architecture

### What is Routing?

**Navigation between views** and URL management.

```javascript
// router/index.js
import { createRouter, createWebHistory } from "vue-router";

const routes = [
  { path: "/", component: GuestLandingView },
  { path: "/login", component: LoginView },
  { path: "/recipes", component: RecipeListView, meta: { requiresAuth: true } },
  { path: "/recipe/:id", component: RecipeDetailView },
  {
    path: "/checkout",
    component: RecipePaymentView,
    meta: { requiresAuth: true },
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Guard: Protect authenticated routes
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next("/login");
  } else {
    next();
  }
});
```

**Responsibilities:**

- ✅ Define routes and components
- ✅ URL synchronization
- ✅ Route guards (authentication)
- ✅ Navigation between views

---

## Axios Client Architecture

### What is apiClient?

**Centralized HTTP client** with auth, errors, and interceptors.

```javascript
// api/axios.js
import axios from "axios";
import { useAuthStore } from "../stores/auth";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

// REQUEST INTERCEPTOR: Add auth token
apiClient.interceptors.request.use((config) => {
  const auth = useAuthStore();
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

// RESPONSE INTERCEPTOR: Handle 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const auth = useAuthStore();
      auth.logout();
      window.location.href = "/login";
    }
    throw error;
  },
);

export default apiClient;
```

---

## Complete Flow Example: User Login

```
1. USER TYPES CREDENTIALS IN COMPONENT
   ↓ LoginView.vue

2. COMPONENT CALLS COMPOSABLE
   ↓ useFormValidation.validate()

3. IF VALID, COMPONENT CALLS STORE ACTION
   ↓ authStore.login(email, password)

4. STORE CALLS SERVICE
   ↓ authService.login(email, password)

5. SERVICE MAKES HTTP REQUEST
   ↓ POST /auth/login/

6. AXIOS ADDS AUTH HEADERS & SENDS
   ↓ apiClient.post()

7. BACKEND VALIDATES & RETURNS TOKEN
   ↓ { access_token, user_info }

8. SERVICE RETURNS DATA TO STORE
   ↓ response.data

9. STORE UPDATES STATE
   ↓ token.value = access_token
   ↓ user.value = user_info
   ↓ isAuthenticated.value = true

10. COMPONENT WATCHES STORE STATE
    ↓ User authenticated!

11. ROUTER REDIRECTS TO DASHBOARD
    ↓ router.push("/recipes")
```

---

## File Organization Summary

```
src/
├── views/              ← Full page components (LoginView, RecipeListView)
├── components/         ← Reusable UI components (RecipeCard, SearchBar)
│   └── LayoutUI/       ← Layout components
├── composables/        ← Reusable logic (useFormValidation, useWebSocketReviews)
├── stores/             ← Global state (Pinia stores)
├── services/           ← API integration (recipeService, authService)
├── api/                ← HTTP client (axios with interceptors)
├── router/             ← Route definitions & guards
└── utils/              ← Utilities (errorHandler, formatters)
```

---

## Key Patterns

| Pattern        | File               | Purpose                        |
| -------------- | ------------------ | ------------------------------ |
| **Component**  | `views/*.vue`      | Display UI + handle user input |
| **Composable** | `composables/*.js` | Reusable logic + local state   |
| **Store**      | `stores/*.js`      | Global persistent state        |
| **Service**    | `services/*.js`    | API calls to backend           |
| **Route**      | `router/index.js`  | URL → Component mapping        |

---

## Best Practices

✅ **Components** should be "dumb" (just display)  
✅ **Composables** should be pure functions  
✅ **Stores** should be single source of truth  
✅ **Services** should handle all API logic  
✅ **Axios** should centralize HTTP concerns  
✅ **Routes** should enforce authentication

---

## Communication Flow Diagram

```
        COMPONENT
      (RecipeCard)
           ↑ watches
           |
           |
        STORE      ← calls →    SERVICE    ← calls →    AXIOS
      (recipeStore)          (recipeService)          (apiClient)
         ↓ state              ↓ data                    ↓ request
         |                    |                        |
         └────────────────────┴────────────────────────→ Backend

                                                    Django Server
```
