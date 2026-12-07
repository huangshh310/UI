/** 编译期最小模块存根：仅用于校验 declare module "vue" 与 "svelte/elements" 扩展，不随 dist 分发。 */
declare module "vue" {
  export interface GlobalComponents {}
}

declare module "svelte/elements" {
  export interface SvelteHTMLElements {}
}
