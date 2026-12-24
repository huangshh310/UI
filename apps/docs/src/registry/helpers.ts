/**
 * 零组件依赖的轻量查询常量与纯函数工具，供客户端组件安全导入，避免拉入全量 Demo 组件图。
 */
import { REGISTRY_ADDRESS } from "@/site/constants";
import type { BlockCategoryId, Category, ComponentDoc, EntryKind } from "./registry.types";
import { ALL_SCREEN_TEMPLATE_SLUGS, templateGroupLabel } from "./screen-groups";
import { UX_WEB_COMPONENT_SLUGS } from "./ux-kernel-slugs";

const UX_SLUG_SET: ReadonlySet<string> = new Set(UX_WEB_COMPONENT_SLUGS);

/** 整页级应用模板（展示于 /templates） */
export const TEMPLATE_SLUGS: ReadonlySet<string> = new Set([
  "dashboard-shell-block",
  "ai-workspace-block",
  "ai-agent-cockpit-block",
  "file-manager-block",
  "onboarding-wizard-block",
  "auth-block",
  ...ALL_SCREEN_TEMPLATE_SLUGS,
]);

/** 核心组合业务区块（置顶展示于 /blocks 的「核心组合」分组） */
export const SECTION_BLOCK_SLUGS: ReadonlySet<string> = new Set([
  "live-session",
  "mission-timeline",
  "mission-control",
  "agent-gallery",
  "revenue-chat",
  "workflow-monitor",
  "support-sidebar",
  "run-inspector",
  "research-sidebar",
  "platform-sidebar",
  "kpi-board",
  "automation-sidebar",
  "app-directory",
  "agent-overview",
  "agent-ops-sidebar",
  "testimonial-wall",
  "task-board",
  "pricing-plans",
  "metrics-dashboard",
  "logo-marquee",
  "invoice-credit",
  "client-context",
  "hero-bento-block",
  "pricing-block",
  "stats-overview-block",
  "settings-block",
  "team-members-block",
  "billing-usage-block",
  "activity-feed-block",
]);

/** 仅凭 slug 判断三层资产归属（零组件图依赖，可供客户端导航安全调用） */
export const slugKind = (slug: string): EntryKind => {
  if (TEMPLATE_SLUGS.has(slug)) return "template";
  if (SECTION_BLOCK_SLUGS.has(slug) || UX_SLUG_SET.has(slug)) return "block";
  return "component";
};

/** 判断条目的三层资产归属：模板 / 区块 / 核心组件 */
export const entryKind = (doc: Pick<ComponentDoc, "slug" | "kind">): EntryKind => {
  if (TEMPLATE_SLUGS.has(doc.slug)) return "template";
  if (doc.kind) return doc.kind;
  return slugKind(doc.slug);
};

/** 三个顶层目录的元信息 */
export const SECTION_META: Record<
  EntryKind,
  { label: string; title: string; href: string; itemUnit: string }
> = {
  component: { label: "组件", title: "组件目录", href: "/components", itemUnit: "个组件" },
  block: { label: "区块", title: "区块目录", href: "/blocks", itemUnit: "个区块" },
  template: { label: "模板", title: "页面模板", href: "/templates", itemUnit: "套模板" },
};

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

export interface BlockCategory {
  id: BlockCategoryId;
  label: string;
}

/** 区块目录页的分类顺序：先核心组合区块，再营销与业务流程，随后各交互分类 */
export const BLOCK_CATEGORIES: BlockCategory[] = [
  { id: "featured", label: "核心组合" },
  { id: "commerce", label: "商业与营销" },
  { id: "blocks", label: "业务流程" },
  { id: "ai", label: "AI 与智能体" },
  { id: "charts", label: "数据与图表" },
  { id: "editors", label: "编辑与工具" },
  { id: "motion", label: "动效与交互" },
  { id: "forms", label: "表单交互" },
  { id: "display", label: "展示卡片" },
  { id: "navigation", label: "导航与布局" },
  { id: "overlays", label: "浮层与反馈" },
  { id: "buttons", label: "按钮动效" },
];

/** 区块在 /blocks 中的分组 ID */
export const blockCategoryId = (doc: Pick<ComponentDoc, "slug" | "category">): BlockCategoryId =>
  SECTION_BLOCK_SLUGS.has(doc.slug) ? "featured" : doc.category;

/** 返回条目在所属目录里的分类中文标签 */
export const entryCategoryLabel = (
  doc: Pick<ComponentDoc, "slug" | "category" | "kind">,
): string => {
  const kind = entryKind(doc);
  if (kind === "template") return templateGroupLabel(doc.slug);
  if (kind === "block") {
    const id = blockCategoryId(doc);
    return BLOCK_CATEGORIES.find((category) => category.id === id)?.label ?? "区块";
  }
  return CATEGORIES.find((category) => category.id === doc.category)?.label ?? "组件";
};

/** 通过 CLI 安装组件的命令 */
export const cliCommand = ({ registryName }: Pick<ComponentDoc, "registryName">): string =>
  `pnpm dlx @matt-ui/cli add ${REGISTRY_ADDRESS}/${registryName}`;
