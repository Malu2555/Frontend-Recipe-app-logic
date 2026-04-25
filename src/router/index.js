// this is the equivalent  of url.py in django
// first of all make the importations and make sure
// only the authenticated users can add recipes/perform  CRUD operations on recipes
import { createRouter, createWebHistory } from "vue-router";
import RecipeListView from "../views/RecipeListView.vue";
import RecipeDetailView from "../views/RecipeDetailView.vue";
import LoginView from "../views/LoginView.vue";
import RegisterView from "../views/RegisterView.vue";
import { useAuthStore } from "../stores/auth";
import RecipeAddView from "../views/RecipeAddView.vue";
import RecipeEditView from "../views/RecipeEditView.vue";
import AccountSettingsView from "../views/AccountSettingsView.vue";
import GuestLandingView from "../views/GuestLandingView.vue";

const routes = [
  { path: "/", name: "home", component: RecipeListView },
  {
    path: "/recipes/:id",
    name: "recipe-detail",
    component: RecipeDetailView,
    props: true,
  },
  { path: "/login", name: "login", component: LoginView },
  { path: "/register", name: "register", component: RegisterView },
  {
    path: "/add-recipe",
    name: "add-recipe",
    component: RecipeAddView,
    meta: { requiresAuth: true },
  },
  {
    path: "/edit-recipe/:id",
    name: "edit-recipe",
    component: RecipeEditView,
    meta: { requiresAuth: true },
  },
  {
    path: "/account-settings",
    name: "account-settings",
    component: AccountSettingsView,
    meta: { requiresAuth: true },
  },
  { path: "/guest", component: GuestLandingView },
];

const router = createRouter({
  history: createWebHistory(), // use HTML5 history mode
  routes,
});

// Navigation guard for route protection
router.beforeEach((to, from, next) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next("/login");
  } else {
    next();
  }
});

export default router;
