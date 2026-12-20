/**
 * 展示站的查询清单：分类、目录条目、CLI 命令与组件关系 helper。
 * 只在服务端导入；客户端组件通过 props 接收裁剪后的 EntrySummary。
 */
import { COMPONENTS } from "./component-docs";
import { BLOCK_CATEGORIES, blockCategoryId, CATEGORIES, cliCommand, entryKind } from "./helpers";
import type { ComponentDoc, EntrySummary, HeroEntry, WorkbenchEntry } from "./registry.types";

export { BLOCK_CATEGORIES, blockCategoryId, CATEGORIES, cliCommand, COMPONENTS, entryKind };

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

/** 「最近」以构建时刻为准：全部页面在构建期静态生成 */
const BUILT_AT = Date.now();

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

export const findComponent = (slug: string): ComponentDoc | undefined =>
  COMPONENTS.find((component) => component.slug === slug);

export const isRecent = ({ createdAt }: ComponentDoc): boolean =>
  BUILT_AT - new Date(createdAt).getTime() <= RECENT_DAYS * 24 * 60 * 60 * 1000;

/** 把完整文档裁剪为目录与导航所需的轻量条目 */
export const toEntrySummary = (doc: ComponentDoc): EntrySummary => {
  const hero = doc.specimens[0];
  return {
    slug: doc.slug,
    name: doc.name,
    description: doc.description,
    category: doc.category,
    kind: entryKind(doc),
    registryName: doc.registryName,
    isNew: isRecent(doc),
    specimenCount: doc.specimens.length,
    hero: hero ? { slug: hero.slug, name: hero.name, file: hero.file } : null,
    searchText: [
      doc.name,
      doc.slug,
      doc.description,
      ...doc.specimens.flatMap((specimen) => [specimen.name, specimen.description]),
    ]
      .join(" ")
      .toLowerCase(),
  };
};

export const toWorkbenchEntry = (doc: ComponentDoc): WorkbenchEntry => ({
  ...toEntrySummary(doc),
  usage: doc.usage,
});

/** 首页展示的精选条目（每个组件取代表性主示例） */
export const FEATURED_ENTRIES: HeroEntry[] = FEATURED_SLUGS.flatMap((slug) => {
  const component = findComponent(slug);
  const summary = component ? toEntrySummary(component) : null;
  return summary?.hero ? [{ ...summary, hero: summary.hero }] : [];
});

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
