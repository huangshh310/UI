import type { StaggeredListVariant } from "@matt-ui/motion";

export interface StaggeredTaskItem {
  id: string;
  title: string;
  meta: string;
  category: "quality" | "release";
}

export const STAGGERED_TASKS: readonly StaggeredTaskItem[] = [
  { id: "contrast", title: "Token 对比度校验", meta: "4.5:1 AA 通过", category: "quality" },
  { id: "registry", title: "Registry 源码扁平化", meta: "64 条目就绪", category: "release" },
  { id: "axe", title: "Playwright 双主题审计", meta: "零 axe 违规", category: "quality" },
  { id: "bundle", title: "ESM 产物按需裁剪", meta: "Tree-Shaking", category: "release" },
];

export const STAGGERED_FILTERS = [
  { id: "all" as const, label: "全部" },
  { id: "quality" as const, label: "质量门禁" },
  { id: "release" as const, label: "发布流水" },
] as const;

export interface StaggeredCheckEntry {
  id: string;
  text: string;
}

export const INITIAL_CHECKS: readonly StaggeredCheckEntry[] = [
  { id: "c1", text: "浅色与深色对比度 >= 4.5:1" },
  { id: "c2", text: "所有交互原语单一底座隔离（ADR-001）" },
  { id: "c3", text: "组件 Registry 独立消费方构建验证通过" },
];

export const EXTRA_CHECKS: readonly StaggeredCheckEntry[] = [
  { id: "c4", text: "键盘 Tab 与方向键焦点环完整可见" },
  { id: "c5", text: "prefers-reduced-motion 自动平滑降级" },
];

export const STAGGERED_VARIANT_OPTIONS: readonly { id: StaggeredListVariant; label: string }[] = [
  { id: "fade-up", label: "Fade Up" },
  { id: "scale", label: "Scale" },
  { id: "slide-left", label: "Slide Left" },
];

export const STAGGERED_VARIANT_ROWS = [
  { id: "r1", name: "设计 Token 同步", detail: "12ms" },
  { id: "r2", name: "组件类型校验", detail: "180ms" },
  { id: "r3", name: "无障碍自动审计", detail: "0 违规" },
] as const;
