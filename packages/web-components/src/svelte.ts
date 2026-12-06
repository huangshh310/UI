/**
 * Svelte 适配入口。
 * Svelte 使用框架原生 custom-element 机制；浏览器中导入本模块即注册 matt-ui 元素。
 */
import { registerBrowserElements } from "./utils/register-browser.js";

export const registerMattSvelteElements = (): Promise<void> => registerBrowserElements();

void registerMattSvelteElements();
