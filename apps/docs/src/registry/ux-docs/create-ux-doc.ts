/**
 * 为交互组件构造统一的 ComponentDoc 文档结构。
 */
import type { ComponentType } from "react";
import type { CategoryId, ComponentDoc, Specimen } from "@/registry/registry.types";

export interface UxDocInput {
  slug: string;
  pascal: string;
  title: string;
  summary: string;
  hint: string;
  category: CategoryId;
  Demo: ComponentType;
  extraSpecimens?: Specimen[];
}

const UX_API_PROPS = [
  {
    name: "theme",
    type: '"light" | "dark"',
    defaultValue: "-",
    description: "局部覆盖浅色或深色主题；省略时跟随宿主文档主题。",
  },
  {
    name: "reducedMotion",
    type: "boolean",
    defaultValue: "false",
    description: "强制启用减少动态效果模式；默认跟随系统 prefers-reduced-motion。",
  },
  {
    name: "fit",
    type: "boolean",
    defaultValue: "false",
    description: "按宿主容器宽度等比自适应缩放，适合窄卡片预览。",
  },
  {
    name: "className",
    type: "string",
    defaultValue: "-",
    description: "附加到外层宿主容器的自定义类名。",
  },
];

const UX_ACCESSIBILITY = [
  "保留完整的语义标签、ARIA 状态属性与键盘交互能力。",
  "响应 prefers-reduced-motion: reduce 与 reducedMotion 属性，动态效果即时收敛到终态。",
  "支持浅色与深色主题切换，样式完全隔离在独立作用域类名内，不污染宿主全局样式。",
];

export const createUxDoc = ({
  slug,
  pascal,
  title,
  summary,
  hint,
  category,
  Demo,
  extraSpecimens = [],
}: UxDocInput): ComponentDoc => ({
  slug,
  name: title,
  description: summary,
  category,
  kind: "block",
  registryName: slug,
  dependencies: ["clsx", "tailwind-merge"],
  usage: `import { ${pascal} } from "@/components/ui/${slug}";

export function Demo() {
  return <${pascal} />;
}`,
  createdAt: "2026-12-06",
  specimens: [
    {
      slug: `${slug}-basic`,
      name: "交互预览",
      description: hint || summary,
      file: `${slug}/basic.tsx`,
      Demo,
    },
    ...extraSpecimens,
  ],
  api: UX_API_PROPS,
  accessibility: UX_ACCESSIBILITY,
});
