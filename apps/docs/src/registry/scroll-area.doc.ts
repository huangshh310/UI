/**
 * ScrollArea 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const SCROLL_AREA_DOC: ComponentDoc = {
  slug: "scroll-area",
  name: "ScrollArea",
  description: "统一滚动条外观并暴露溢出状态的滚动容器。",
  category: "display",
  registryName: "scroll-area",
  usage: `import { ScrollArea } from "@/components/ui/scroll-area";

export function Demo() {
  return <ScrollArea height={180}>内容</ScrollArea>;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "scroll-area-basic",
      name: "基本用法",
      description: "固定高度容器内滚动一组任务。",
      file: "scroll-area/basic.tsx",
    },
  ],
  api: [
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "滚动内容，由使用者提供。",
    },
    {
      name: "height",
      type: "number | string",
      defaultValue: "—",
      description: "滚动区域高度，数字按 px 处理。",
    },
    {
      name: "width",
      type: "number | string",
      defaultValue: "—",
      description: "滚动区域宽度，数字按 px 处理。",
    },
    {
      name: "orientation",
      type: '"vertical" | "horizontal" | "both"',
      defaultValue: '"vertical"',
      description: "需要显示的滚动条方向。",
    },
    {
      name: "keepScrollbarsMounted",
      type: "boolean",
      defaultValue: "false",
      description: "未溢出时是否仍保留滚动条节点。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，经 cn 合并。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "根节点内联样式，与 height / width 合并，同名键以 style 为准。",
    },
    {
      name: "viewportClassName",
      type: "string",
      defaultValue: "—",
      description: "视口节点类名。",
    },
  ],
  accessibility: [
    "保留真实滚动容器语义与原生滚动行为，滚动条仅增强视觉与一致性。",
    "内容溢出时视口可键盘聚焦（tabIndex=0），方向键与翻页键可滚动。",
  ],
};
