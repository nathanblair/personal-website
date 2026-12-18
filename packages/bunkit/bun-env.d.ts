declare module "bunkit:template" {
  const template: string
  export default template
}

declare module "bunkit:routes" {
  const routes: import("./plugins/routes.ts").Route[]
  export default routes
}
