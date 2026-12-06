/**
 * ScrollArea 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { ScrollAreaBasic } from "@/demos/scroll-area/basic";
import type { ComponentDoc } from "./registry.types";

export const SCROLL_AREA_DOC: ComponentDoc = {
  slug: "scroll-area",
  name: "ScrollArea",
  description: "统一滚动条外观并暴露溢出状态的滚动容器。",
  category: "display",
  registryName: "scroll-area",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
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
      Demo: ScrollAreaBasic,
    },
  ],
  api: [
    {
      name: "height / width",
      type: "number | string",
      defaultValue: "—",
      description: "滚动区域尺寸。",
    },
    {
      name: "orientation",
      type: '"vertical" | "horizontal" | "both"',
      defaultValue: '"vertical"',
      description: "需要显示的滚动条方向。",
    },
  ],
  accessibility: ["保留真实滚动容器语义与原生滚动行为，滚动条仅增强视觉与一致性。"],
};
