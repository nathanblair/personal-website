declare module "*.css" {}

declare module "site.pages" {
  export const pages: Record<string, import("svelte").Component>
}

declare module "*.svg" {
  const path: `${string}.svg`
  export = path
}

declare module "*.module.css" {
  const classes: { readonly [key: string]: string }
  export = classes
}
