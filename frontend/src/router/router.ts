import { createRouter, createWebHistory } from "vue-router";
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      name: "home",
      path: "/",
      component: () => import("../pages/Home.vue"),
    },
    {
      name: "login",
      path: "/login",
      component: () => import("../pages/Login.vue"),
    },
  ],
});
export default router;
