/** 注册全部跨框架交互自定义元素（<matt-<slug>>）。 */
import { UX_ELEMENT_DEFINITIONS } from "../components/ux/index.js";
import { createMattUxElementClass } from "../components/ux-element.js";
import type { UxKernelSpec } from "../components/ux-runtime.js";
import { defineElement } from "../utils/dom.js";
import { UX_SPECS_PART_01 } from "./part-01.js";
import { UX_SPECS_PART_02 } from "./part-02.js";
import { UX_SPECS_PART_03 } from "./part-03.js";
import { UX_SPECS_PART_04 } from "./part-04.js";
import { UX_SPECS_PART_05 } from "./part-05.js";
import { UX_SPECS_PART_06 } from "./part-06.js";
import { UX_SPECS_PART_07 } from "./part-07.js";
import { UX_SPECS_PART_08 } from "./part-08.js";
import { UX_SPECS_PART_09 } from "./part-09.js";
import { UX_SPECS_PART_10 } from "./part-10.js";
import { UX_SPECS_PART_11 } from "./part-11.js";
import { UX_SPECS_PART_12 } from "./part-12.js";
import { UX_SPECS_PART_13 } from "./part-13.js";
import { UX_SPECS_PART_14 } from "./part-14.js";
import { UX_SPECS_PART_15 } from "./part-15.js";
import { UX_SPECS_PART_16 } from "./part-16.js";
import { UX_SPECS_PART_17 } from "./part-17.js";
import { UX_SPECS_PART_18 } from "./part-18.js";
import { UX_SPECS_PART_19 } from "./part-19.js";
import { UX_SPECS_PART_20 } from "./part-20.js";

export const UX_KERNEL_SPECS: readonly UxKernelSpec[] = [
  ...UX_SPECS_PART_01,
  ...UX_SPECS_PART_02,
  ...UX_SPECS_PART_03,
  ...UX_SPECS_PART_04,
  ...UX_SPECS_PART_05,
  ...UX_SPECS_PART_06,
  ...UX_SPECS_PART_07,
  ...UX_SPECS_PART_08,
  ...UX_SPECS_PART_09,
  ...UX_SPECS_PART_10,
  ...UX_SPECS_PART_11,
  ...UX_SPECS_PART_12,
  ...UX_SPECS_PART_13,
  ...UX_SPECS_PART_14,
  ...UX_SPECS_PART_15,
  ...UX_SPECS_PART_16,
  ...UX_SPECS_PART_17,
  ...UX_SPECS_PART_18,
  ...UX_SPECS_PART_19,
  ...UX_SPECS_PART_20,
];

export const registerMattUxElements = (): readonly string[] => {
  const tags: string[] = [];
  // 已改写为数据驱动内核的元素优先注册，同名规格元素随后被 defineElement 守卫跳过
  for (const [tag, element] of UX_ELEMENT_DEFINITIONS) {
    defineElement(tag, element);
    tags.push(tag);
  }
  for (const spec of UX_KERNEL_SPECS) {
    const tag = `matt-${spec.slug}`;
    if (tags.includes(tag)) continue;
    defineElement(tag, createMattUxElementClass(spec));
    tags.push(tag);
  }
  return tags;
};
