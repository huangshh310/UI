/**
 * Vue 适配入口。
 * Vue 使用框架原生 custom-element 机制；本模块负责浏览器端注册与全局模板组件类型声明。
 */
import type { MattCoreElementAttributeMap, MattUxElementAttributes } from "./framework-types.js";
import type { MattUxTagName } from "./ux/tags.js";
import { registerBrowserElements } from "./utils/register-browser.js";

type VueCustomElementProps<Attributes> = Attributes & {
  onChange?: (event: CustomEvent) => void;
  onSelect?: (event: CustomEvent) => void;
  "onMatt-change"?: (event: CustomEvent) => void;
  "onMatt-select"?: (event: CustomEvent) => void;
};

type VueCustomElementComponent<Attributes> = new () => {
  $props: VueCustomElementProps<Attributes>;
};

export type MattVueCoreComponents = {
  [K in keyof MattCoreElementAttributeMap]: VueCustomElementComponent<
    MattCoreElementAttributeMap[K]
  >;
};

export type MattVueUxComponents = Record<
  MattUxTagName,
  VueCustomElementComponent<MattUxElementAttributes>
>;

export type MattVueGlobalComponents = MattVueCoreComponents & MattVueUxComponents;

declare module "vue" {
  export interface GlobalComponents extends MattVueCoreComponents, MattVueUxComponents {}
}

export const registerMattVueElements = (): Promise<void> => registerBrowserElements();

void registerMattVueElements();
