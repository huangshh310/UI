/**
 * IconTile 的文档数据：示例清单、API 表格、可访问性说明。
 */
import IconTileBasicDemo from "@/demos/icon-tile/basic";
import IconTileListRowDemo from "@/demos/icon-tile/list-row";
import IconTileSizesDemo from "@/demos/icon-tile/sizes";
import IconTileStatusDemo from "@/demos/icon-tile/status-overlay";
import IconTileContentDemo from "@/demos/icon-tile/text-content";
import IconTileTonesDemo from "@/demos/icon-tile/tones";
import IconTileVariantsDemo from "@/demos/icon-tile/variants";
import type { ComponentDoc } from "./registry.types";

export const ICON_TILE_DOC: ComponentDoc = {
  slug: "icon-tile",
  name: "Icon Tile",
  description:
    "统一方形图标表面容器：把任意图标、首字母或计数约束在一致的尺寸与圆角里，五种表面形态适配列表行、功能卡与空态。",
  category: "display",
  registryName: "icon-tile",
  dependencies: ["class-variance-authority", "@base-ui/react"],
  usage: `import { IconTile } from "@/components/ui/icon-tile";
import { Folder } from "lucide-react";

export function Demo() {
  return (
    <IconTile variant="elevated" size="lg">
      <Folder />
    </IconTile>
  );
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "基本用法",
      description: "默认 outline 表面包裹一枚图标：列表行与工具栏的安静形态。",
      file: "icon-tile/basic.tsx",
      Demo: IconTileBasicDemo,
    },
    {
      slug: "variants",
      name: "五种表面形态",
      description: "outline / elevated / soft / solid / frame 并排对比，同一图标下的表面质感差异。",
      file: "icon-tile/variants.tsx",
      Demo: IconTileVariantsDemo,
    },
    {
      slug: "sizes",
      name: "五档尺寸",
      description: "xs 到 xl 底部对齐对比，盒体、图标与内缩边距按同一比例联动缩放。",
      file: "icon-tile/sizes.tsx",
      Demo: IconTileSizesDemo,
    },
    {
      slug: "tones",
      name: "语义色调",
      description: "soft 与 solid 的全部填充派生自 currentColor，一个文字色类即可整体换色。",
      file: "icon-tile/tones.tsx",
      Demo: IconTileTonesDemo,
    },
    {
      slug: "text-content",
      name: "文本内容与链接",
      description: "首字母、计数与 render 组合的链接形态，交互贴片由使用方提供可访问名称。",
      file: "icon-tile/text-content.tsx",
      Demo: IconTileContentDemo,
      directory: false,
    },
    {
      slug: "status-overlay",
      name: "状态点覆盖",
      description: "右上角状态点与计数徽章，用页面色描边环从贴片中切出。",
      file: "icon-tile/status-overlay.tsx",
      Demo: IconTileStatusDemo,
      directory: false,
    },
    {
      slug: "list-row",
      name: "列表行媒体位",
      description: "小号凸起贴片在描边列表行中作为媒体区，搭配标题与更新信息。",
      file: "icon-tile/list-row.tsx",
      Demo: IconTileListRowDemo,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"outline" | "elevated" | "soft" | "solid" | "frame"',
      defaultValue: '"outline"',
      description: "表面形态；soft 与 solid 派生自 currentColor，可用文字色类整体换色",
    },
    {
      name: "size",
      type: '"xs" | "sm" | "default" | "lg" | "xl"',
      defaultValue: '"default"',
      description: "尺寸规格；盒体、图标与内缩边距按比例联动",
    },
    {
      name: "radius",
      type: '"default" | "full"',
      defaultValue: '"default"',
      description: "圆角形态；default 跟随主题圆角并钳制比例，full 为圆形",
    },
    {
      name: "render",
      type: "ReactElement",
      defaultValue: "—",
      description: "base-ui render 组合，把根节点渲染为链接或按钮",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "自定义尺寸与色调；--icon-tile-* 变量可整体覆盖比例",
    },
  ],
  accessibility: [
    "内部 SVG 图标固定 pointer-events-none；纯装饰贴片无需额外处理，交互形态由包装的元素承担角色与名称。",
    "render 组合为链接或按钮时，使用方必须通过 aria-label 或可见文本提供可访问名称。",
  ],
};
