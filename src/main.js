import { createApp } from "vue";
import { createPinia } from "pinia";
import router from "./router/index.js";
import "./style.css";
import App from "./App.vue";
import ToastPlugin from "vue-toast-notification";
import "vue-toast-notification/dist/theme-bootstrap.css";

const app = createApp(App);

// Initialize Pinia for state management
app.use(createPinia());

// Initialize Vue Router for navigation
app.use(router);

// Initialize Toast notifications
app.use(ToastPlugin);

// Mount the app to the DOM
app.mount("#app");
