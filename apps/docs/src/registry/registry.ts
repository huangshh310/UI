/**
 * 展示站的查询清单：分类、目录条目、CLI 命令与组件关系 helper。
 */
import { REGISTRY_ADDRESS } from "@/site/constants";
import { COMPONENTS } from "./component-docs";
import type { Category, ComponentDoc, Specimen } from "./registry.types";

export { COMPONENTS };

export const CATEGORIES: Category[] = [
  { id: "buttons", label: "按钮" },
  { id: "forms", label: "表单" },
  { id: "overlays", label: "浮层" },
  { id: "navigation", label: "导航与布局" },
  { id: "display", label: "展示" },
  { id: "charts", label: "数据与图表" },
  { id: "editors", label: "编辑与工具" },
  { id: "motion", label: "动效" },
  { id: "ai", label: "AI 与智能体" },
  { id: "commerce", label: "商业与营销" },
  { id: "blocks", label: "区块" },
];

/** 收录后多少天内算「最近」 */
const RECENT_DAYS = 30;

/** 目录页的一个条目：示例，加上它所属的组件 */
export interface DirectoryEntry {
  specimen: Specimen;
  component: ComponentDoc;
}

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
  "origin-dropdown",
  "pagination",
  "spring-select",
  "liquid-toggle",
  "ai-image-reveal",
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

/** 示例在详情页上的地址 */
export const specimenHref = ({ specimen, component }: DirectoryEntry): string =>
  `/components/${component.slug}#${specimen.slug}`;

/** 通过 CLI 安装组件的命令 */
export const cliCommand = ({ registryName }: ComponentDoc): string =>
  `pnpm dlx @matt-ui/cli add ${REGISTRY_ADDRESS}/${registryName}`;

export const isRecent = ({ createdAt }: ComponentDoc, now: Date): boolean =>
  now.getTime() - new Date(createdAt).getTime() <= RECENT_DAYS * 24 * 60 * 60 * 1000;

export const recentComponentSlugs = (): string[] => {
  const now = new Date();
  return COMPONENTS.filter((component) => isRecent(component, now)).map(({ slug }) => slug);
};

export const neighbours = (slug: string) => {
  const index = COMPONENTS.findIndex((component) => component.slug === slug);
  return { previous: COMPONENTS[index - 1], next: COMPONENTS[index + 1] };
};

export const relatedComponents = ({ slug, category }: ComponentDoc): ComponentDoc[] =>
  COMPONENTS.filter((other) => other.slug !== slug && other.category === category).slice(0, 3);
