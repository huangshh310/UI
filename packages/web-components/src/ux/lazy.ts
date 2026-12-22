/**
 * 按标签名按需加载单个 UX 规格分片并注册对应自定义元素，避免单组件预览拉取全量 3.4MB 规格包。
 */
import { UX_ELEMENT_DEFINITIONS } from "../components/ux/index.js";
import { createMattUxElementClass } from "../components/ux-element.js";
import type { UxKernelSpec } from "../components/ux-runtime.js";
import { defineElement } from "../utils/dom.js";
import { UX_SLUG_SHARD } from "./shard-map.js";

const PART_LOADERS: Readonly<Record<number, () => Promise<readonly UxKernelSpec[]>>> = {
  1: () => import("./part-01.js").then((m) => m.UX_SPECS_PART_01),
  2: () => import("./part-02.js").then((m) => m.UX_SPECS_PART_02),
  3: () => import("./part-03.js").then((m) => m.UX_SPECS_PART_03),
  4: () => import("./part-04.js").then((m) => m.UX_SPECS_PART_04),
  5: () => import("./part-05.js").then((m) => m.UX_SPECS_PART_05),
  6: () => import("./part-06.js").then((m) => m.UX_SPECS_PART_06),
  7: () => import("./part-07.js").then((m) => m.UX_SPECS_PART_07),
  8: () => import("./part-08.js").then((m) => m.UX_SPECS_PART_08),
  9: () => import("./part-09.js").then((m) => m.UX_SPECS_PART_09),
  10: () => import("./part-10.js").then((m) => m.UX_SPECS_PART_10),
  11: () => import("./part-11.js").then((m) => m.UX_SPECS_PART_11),
  12: () => import("./part-12.js").then((m) => m.UX_SPECS_PART_12),
  13: () => import("./part-13.js").then((m) => m.UX_SPECS_PART_13),
  14: () => import("./part-14.js").then((m) => m.UX_SPECS_PART_14),
  15: () => import("./part-15.js").then((m) => m.UX_SPECS_PART_15),
  16: () => import("./part-16.js").then((m) => m.UX_SPECS_PART_16),
  17: () => import("./part-17.js").then((m) => m.UX_SPECS_PART_17),
  18: () => import("./part-18.js").then((m) => m.UX_SPECS_PART_18),
  19: () => import("./part-19.js").then((m) => m.UX_SPECS_PART_19),
  20: () => import("./part-20.js").then((m) => m.UX_SPECS_PART_20),
};

const registerDirectDefinitions = (wantedTags: ReadonlySet<string>): Set<string> => {
  const matched = new Set<string>();
  for (const [tag, element] of UX_ELEMENT_DEFINITIONS) {
    if (!wantedTags.has(tag)) continue;
    defineElement(tag, element);
    matched.add(tag);
  }
  return matched;
};

export const registerMattUxTags = async (tags: readonly string[]): Promise<readonly string[]> => {
  const wanted = new Set(tags);
  const registered = registerDirectDefinitions(wanted);
  const neededShards = new Map<number, Set<string>>();

  for (const tag of wanted) {
    if (registered.has(tag) || !tag.startsWith("matt-")) continue;
    const slug = tag.slice(5);
    if (!Object.hasOwn(UX_SLUG_SHARD, slug)) continue;
    const part = UX_SLUG_SHARD[slug]!;
    const set = neededShards.get(part) ?? new Set<string>();
    set.add(slug);
    neededShards.set(part, set);
  }

  await Promise.all(
    [...neededShards.entries()].map(async ([part, slugs]) => {
      const loader = PART_LOADERS[part];
      if (!loader) return;
      const specs = await loader();
      for (const spec of specs) {
        if (!slugs.has(spec.slug)) continue;
        const tag = `matt-${spec.slug}`;
        defineElement(tag, createMattUxElementClass(spec));
        registered.add(tag);
      }
    }),
  );

  return [...registered];
};
