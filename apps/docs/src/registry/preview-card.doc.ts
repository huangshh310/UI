/**
 * PreviewCard 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { PreviewCardBasic } from "@/demos/preview-card/basic";
import type { ComponentDoc } from "./registry.types";

export const PREVIEW_CARD_DOC: ComponentDoc = {
  slug: "preview-card",
  name: "PreviewCard",
  description: "悬停或聚焦触发器时展示的富内容预览浮层。",
  category: "overlays",
  registryName: "preview-card",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { PreviewCard } from "@/components/ui/preview-card";

export function Demo() {
  return <PreviewCard trigger={<a href="#">查看</a>}>预览内容</PreviewCard>;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "preview-card-basic",
      name: "基本用法",
      description: "链接触发的工作区摘要预览。",
      file: "preview-card/basic.tsx",
      Demo: PreviewCardBasic,
    },
  ],
  api: [
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "直接作为触发器渲染的元素。",
    },
    { name: "delay", type: "number", defaultValue: "200", description: "悬停打开前的延迟毫秒数。" },
  ],
  accessibility: ["悬停与键盘聚焦均可打开；适合补充预览，不承载必须完成的操作。"],
};
