/**
 * Angular 适配入口。
 * Angular 使用 CUSTOM_ELEMENTS_SCHEMA 与框架原生 custom-element 机制；本模块负责注册并导出元素属性契约。
 */
import type { MattCoreElementAttributeMap, MattUxElementAttributes } from "./framework-types.js";
import type { MattUxTagName } from "./ux/tags.js";
import { registerBrowserElements } from "./utils/register-browser.js";

export type MattAngularElementMap = MattCoreElementAttributeMap &
  Record<MattUxTagName, MattUxElementAttributes>;

export const registerMattAngularElements = (): Promise<void> => registerBrowserElements();

void registerMattAngularElements();
