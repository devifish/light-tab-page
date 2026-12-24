import { createVaporApp } from "vue"
import Router from "./router"
import Store from "./store"
import App from "./App.vue"
import "virtual:uno.css"
import "./style/index.css"

const app = createVaporApp(App)
app.use(Router)
app.use(Store)

app.mount(document.body)
