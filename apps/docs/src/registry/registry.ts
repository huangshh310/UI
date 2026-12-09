/**
 * 展示站的查询清单：分类、目录条目、CLI 命令与组件关系 helper。
 */
import { COMPONENTS } from "./component-docs";
import {
  BLOCK_CATEGORIES,
  blockCategoryId,
  CATEGORIES,
  cliCommand,
  entryKind,
  specimenHref,
  type DirectoryEntry,
} from "./helpers";
import type { ComponentDoc } from "./registry.types";

export {
  BLOCK_CATEGORIES,
  blockCategoryId,
  CATEGORIES,
  cliCommand,
  COMPONENTS,
  entryKind,
  specimenHref,
  type DirectoryEntry,
};

/** 按三层资产拆分的只读视图：核心组件（/components）、区块（/blocks）、页面模板（/templates） */
export const CORE_COMPONENTS: ComponentDoc[] = COMPONENTS.filter(
  (item) => entryKind(item) === "component",
);
export const BLOCK_ITEMS: ComponentDoc[] = COMPONENTS.filter((item) => entryKind(item) === "block");
export const TEMPLATE_ITEMS: ComponentDoc[] = COMPONENTS.filter(
  (item) => entryKind(item) === "template",
);

/** 收录后多少天内算「最近」 */
const RECENT_DAYS = 30;

/** 全部详情页包含的实时交互场景总数 */
export const TOTAL_SPECIMEN_COUNT: number = COMPONENTS.reduce(
  (sum, component) => sum + component.specimens.length,
  0,
);

/** 把目录页展示的代表性示例摊平，供画廊筛选使用 */
export const DIRECTORY: DirectoryEntry[] = COMPONENTS.flatMap((component) =>
  component.specimens
    .filter((specimen) => specimen.directory !== false)
    .map((specimen) => ({ specimen, component })),
);

/**
 * 首页精选顺序：按组件去重，优先展示形态各异的交互组件，
 * 避免同一组件的多组基础变体占满首屏网格。
 */
const FEATURED_SLUGS = [
  "thinking-orb",
  "lock-input",
  "number-flow",
  "slider",
  "spring-select",
  "segmented-control",
  "number-input",
  "ai-agent-activity",
  "button",
];

/** 首页展示的精选示例（每个组件取代表性主示例） */
export const FEATURED_DIRECTORY: DirectoryEntry[] = FEATURED_SLUGS.flatMap((slug) => {
  const component = COMPONENTS.find((item) => item.slug === slug);
  const specimen = component?.specimens[0];
  return component && specimen ? [{ component, specimen }] : [];
});

export const findComponent = (slug: string): ComponentDoc | undefined =>
  COMPONENTS.find((component) => component.slug === slug);

export const isRecent = ({ createdAt }: ComponentDoc, now: Date): boolean =>
  now.getTime() - new Date(createdAt).getTime() <= RECENT_DAYS * 24 * 60 * 60 * 1000;

export const recentComponentSlugs = (): string[] => {
  const now = new Date();
  return COMPONENTS.filter((component) => isRecent(component, now)).map(({ slug }) => slug);
};

const itemsByKind = (doc: ComponentDoc): ComponentDoc[] => {
  const kind = entryKind(doc);
  if (kind === "template") return TEMPLATE_ITEMS;
  if (kind === "block") return BLOCK_ITEMS;
  return CORE_COMPONENTS;
};

export const neighbours = (slug: string) => {
  const current = findComponent(slug);
  if (!current) return { previous: undefined, next: undefined };
  const list = itemsByKind(current);
  const index = list.findIndex((component) => component.slug === slug);
  return { previous: list[index - 1], next: list[index + 1] };
};

export const relatedComponents = (doc: ComponentDoc): ComponentDoc[] => {
  const list = itemsByKind(doc);
  if (entryKind(doc) === "template") {
    return list.filter((other) => other.slug !== doc.slug).slice(0, 3);
  }
  return list
    .filter((other) => other.slug !== doc.slug && other.category === doc.category)
    .slice(0, 3);
};
