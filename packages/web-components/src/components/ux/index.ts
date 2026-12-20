/**
 * 已改写为数据驱动行为内核的 UX 元素：标签名与元素类的注册表。
 * register.ts 先注册这里的元素，未改写的元素继续由规格运行时提供。
 * 每个元素模块导出 elementDefinitions，本文件按模块汇总。
 */
import * as adventDoors from "./advent-doors.js";

export const UX_ELEMENT_DEFINITIONS: readonly (readonly [string, CustomElementConstructor])[] = [
  ...adventDoors.elementDefinitions,
];
