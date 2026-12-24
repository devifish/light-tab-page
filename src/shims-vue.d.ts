declare module "*.vue" {
  import type { DefineVaporComponent } from "vue"
  const component: DefineVaporComponent
  export default component
}
