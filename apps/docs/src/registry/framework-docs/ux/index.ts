/** 已改写为数据驱动内核的 UX 元素文档：slug -> 内核文档。未登记的 UX 元素沿用规格运行时的通用文档。 */
import type { KernelComponentDoc } from "../types";
import * as adventDoors from "./advent-doors";

export const UX_KERNEL_DOCS: Readonly<Record<string, KernelComponentDoc>> = {
  "advent-doors": adventDoors.kernelDoc,
};
