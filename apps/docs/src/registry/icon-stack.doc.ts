/**
 * IconStack 的文档数据：示例清单、API 表格、可访问性说明。
 */
import IconStackBadgeDemo from "@/demos/icon-stack/badge-overlay";
import IconStackBasicDemo from "@/demos/icon-stack/basic";
import IconStackEmptyStateDemo from "@/demos/icon-stack/empty-state";
import IconStackItemMediaDemo from "@/demos/icon-stack/item-media";
import IconStackSizesDemo from "@/demos/icon-stack/sizes";
import IconStackTonesDemo from "@/demos/icon-stack/tones";
import type { ComponentDoc } from "./registry.types";

export const ICON_STACK_DOC: ComponentDoc = {
  slug: "icon-stack",
  name: "Icon Stack",
  description:
    "分层等距图标插画容器：用 SVG 叠层、描边与地面投影为图标增加立体感，无需外部图片，适用于空态、列表行与功能卡片。",
  category: "display",
  registryName: "icon-stack",
  dependencies: ["class-variance-authority"],
  usage: `import { IconStack } from "@/components/ui/icon-stack";
import { Inbox } from "lucide-react";

export function Demo() {
  return (
    <IconStack aria-hidden="true" tone="primary">
      <Inbox className="size-4 text-primary" />
    </IconStack>
  );
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "基本用法",
      description: "默认尺寸与中性色调：一片三层等距叠层，上面放一枚小图标。",
      file: "icon-stack/basic.tsx",
      Demo: IconStackBasicDemo,
    },
    {
      slug: "sizes",
      name: "三档尺寸",
      description: "sm / md / lg 并排对比，叠层与内部图标等比缩放并保持 72×81 的投影比例。",
      file: "icon-stack/sizes.tsx",
      Demo: IconStackSizesDemo,
    },
    {
      slug: "tones",
      name: "语义色调",
      description:
        "neutral / primary / success / warning 四种色调：描边与投影跟随容器文字色，图标颜色由子元素自己的类名决定。",
      file: "icon-stack/tones.tsx",
      Demo: IconStackTonesDemo,
    },
    {
      slug: "badge-overlay",
      name: "徽标覆盖",
      description: "用带描边圆徽标替代裸图标，覆盖在主色大尺寸叠层上，适合完成态与状态强调。",
      file: "icon-stack/badge-overlay.tsx",
      Demo: IconStackBadgeDemo,
      directory: false,
    },
    {
      slug: "empty-state",
      name: "空态插画",
      description: "把 IconStack 放进 EmptyState 的插画槽，构成首次使用引导空态。",
      file: "icon-stack/empty-state.tsx",
      Demo: IconStackEmptyStateDemo,
    },
    {
      slug: "item-media",
      name: "列表行媒体位",
      description:
        "最小尺寸的 IconStack 作为描边列表行的媒体区，为包条目与初始化清单提供视觉锚点。",
      file: "icon-stack/item-media.tsx",
      Demo: IconStackItemMediaDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "尺寸规格；保持 72×81 等距投影比例，内部图标需单独用类名缩放",
    },
    {
      name: "tone",
      type: '"neutral" | "primary" | "success" | "warning"',
      defaultValue: '"neutral"',
      description: "层片描边与地面投影的语义色调；不影响内容槽里图标的颜色",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "投影叠加到最上层的装饰内容（图标、徽标等）；该槽禁止指针事件",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "覆盖容器尺寸、色调与布局；其余原生 div 属性全部透传",
    },
  ],
  accessibility: [
    "内部 SVG 插画固定 aria-hidden，纯装饰场景由使用方在容器上加 aria-hidden，语义信息交给周边文案。",
    "内容槽带有等距投影变换且 pointer-events-none，只承载装饰内容；可交互控件应放在容器之外。",
  ],
};
