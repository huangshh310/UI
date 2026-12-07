/**
 * Svelte 适配入口。
 * Svelte 使用框架原生 custom-element 机制；本模块负责浏览器端注册与模板元素类型声明。
 */
import type { MattCoreElementAttributeMap, MattUxElementAttributes } from "./framework-types.js";
import type { MattUxTagName } from "./ux/tags.js";
import { registerBrowserElements } from "./utils/register-browser.js";

type SvelteCustomElementAttrs<Attributes> = Attributes & {
  class?: string;
  id?: string;
  slot?: string;
  style?: string;
  onchange?: (event: CustomEvent) => void;
  onselect?: (event: CustomEvent) => void;
  "onmatt-change"?: (event: CustomEvent) => void;
  "onmatt-select"?: (event: CustomEvent) => void;
};

export type MattSvelteCoreElements = {
  [K in keyof MattCoreElementAttributeMap]: SvelteCustomElementAttrs<
    MattCoreElementAttributeMap[K]
  >;
};

export type MattSvelteUxElements = Record<
  MattUxTagName,
  SvelteCustomElementAttrs<MattUxElementAttributes>
>;

export type MattSvelteHTMLElements = MattSvelteCoreElements & MattSvelteUxElements;

declare module "svelte/elements" {
  export interface SvelteHTMLElements extends MattSvelteCoreElements, MattSvelteUxElements {}
}

export const registerMattSvelteElements = (): Promise<void> => registerBrowserElements();

void registerMattSvelteElements();
