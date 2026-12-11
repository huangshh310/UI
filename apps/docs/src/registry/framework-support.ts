/**
 * 组件跨框架支持矩阵的唯一事实源。
 * React 是完整 canonical 实现；其余五入口共享 @matt-ui/web-components 内核。
 * “存在内核”不等于已经达到完整 SSR 与视觉/行为 parity，因此支持状态必须分层表达。
 */
import { UX_WEB_COMPONENT_SLUGS } from "./ux-kernel-slugs";

export type FrameworkId = "react" | "vue" | "svelte" | "solid" | "angular" | "web";

export const FRAMEWORKS: { id: FrameworkId; label: string }[] = [
  { id: "react", label: "React" },
  { id: "vue", label: "Vue" },
  { id: "svelte", label: "Svelte" },
  { id: "solid", label: "Solid" },
  { id: "angular", label: "Angular" },
  { id: "web", label: "Web" },
];

/** 当前已经拥有 Web Components 行为内核的 canonical 组件 slug */
export const WEB_COMPONENT_KERNEL_SLUGS = [
  "accordion",
  "avatar",
  "button",
  "button-group",
  "cascader",
  "checkbox",
  "collapsible",
  "combobox",
  "data-table",
  "dialog",
  "file-type",
  "icon-tile",
  "input",
  "input-group",
  "frame",
  "item",
  "kbd",
  "menu",
  "meter",
  "number-input",
  "popover",
  "radio-group",
  "rating",
  "reasoning-effort",
  "select",
  "slider",
  "switch",
  "tabs",
  "textarea",
  "toggle",
] as const;

export type WebComponentKernelSlug = (typeof WEB_COMPONENT_KERNEL_SLUGS)[number];

/**
 * 已通过 ADR-007 完整验收的核心内核。
 * 其余核心组件完成视觉与 SSR parity 迁移后逐个登记，且必须是 WEB_COMPONENT_KERNEL_SLUGS 的子集。
 */
export const FULL_PARITY_KERNEL_SLUGS = [
  "button",
  "number-input",
  "reasoning-effort",
] as const satisfies readonly WebComponentKernelSlug[];

export type KernelSupportLevel = "react-only" | "behavior-kernel" | "full-parity";

const WEB_COMPONENT_SLUGS = new Set<string>(WEB_COMPONENT_KERNEL_SLUGS);
const UX_COMPONENT_SLUGS = new Set<string>(UX_WEB_COMPONENT_SLUGS);
const FULL_PARITY_SLUGS = new Set<string>(FULL_PARITY_KERNEL_SLUGS);

export const isUxWebComponentSlug = (slug: string): boolean => UX_COMPONENT_SLUGS.has(slug);

export const hasWebComponentKernel = (slug: string): boolean =>
  WEB_COMPONENT_SLUGS.has(slug) || UX_COMPONENT_SLUGS.has(slug);

export const hasFullParityKernel = (slug: string): boolean =>
  FULL_PARITY_SLUGS.has(slug) || UX_COMPONENT_SLUGS.has(slug);

export const kernelSupportLevel = (slug: string): KernelSupportLevel => {
  if (hasFullParityKernel(slug)) return "full-parity";
  if (hasWebComponentKernel(slug)) return "behavior-kernel";
  return "react-only";
};

export const supportedFrameworks = (slug: string): FrameworkId[] =>
  hasWebComponentKernel(slug) ? FRAMEWORKS.map(({ id }) => id) : ["react"];

/** 框架支持状态的简短中文标签，用于区块工作台卡片的角标 */
export const frameworkSupportLabel = (slug: string): string => {
  const level = kernelSupportLevel(slug);
  if (level === "full-parity") return "6 个框架";
  if (level === "behavior-kernel") return "内核过渡";
  return "React";
};
