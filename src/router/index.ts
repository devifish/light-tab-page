import { createRouter, createWebHashHistory } from "vue-router"
import Home from "@/views/home/Index.vue"

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      name: "Home",
      component: Home
    },
    {
      path: "/popup",
      name: "Popup",
      component: () => import("@/views/popup/Index.vue")
    }
  ]
})
