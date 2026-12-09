/**
 * ContextMenu 的文档数据：示例清单、API 表格、可访问性说明。
 */
import ContextMenuArtworkCardDemo from "@/demos/context-menu/artwork-card";
import { ContextMenuBasic } from "@/demos/context-menu/basic";
import ContextMenuCanvasViewDemo from "@/demos/context-menu/canvas-view";
import ContextMenuDisabledDemo from "@/demos/context-menu/disabled";
import type { ComponentDoc } from "./registry.types";

export const CONTEXT_MENU_DOC: ComponentDoc = {
  slug: "context-menu",
  name: "ContextMenu",
  description: "由右键或长按区域触发的上下文动作菜单，支持图标、勾选态、快捷键与危险分组分隔线。",
  category: "navigation",
  registryName: "context-menu",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { ContextMenu } from "@/components/ui/context-menu";

export function Demo() {
  return (
    <ContextMenu
      items={[
        { id: "copy", label: "复制", shortcut: "⌘C" },
        { id: "delete", label: "删除", dividerBefore: true, destructive: true },
      ]}
    >
      <div>右键此区域</div>
    </ContextMenu>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "context-menu-basic",
      name: "基本用法",
      description: "右键区域显示文件操作。",
      file: "context-menu/basic.tsx",
      Demo: ContextMenuBasic,
    },
    {
      slug: "canvas-view",
      name: "画布视图勾选菜单",
      description: "使用 checked 呈现实时可切换的网格、吸附与标尺视图选项。",
      file: "context-menu/canvas-view.tsx",
      Demo: ContextMenuCanvasViewDemo,
      directory: false,
    },
    {
      slug: "artwork-card",
      name: "作品卡片右键动作菜单",
      description: "结合 CardMedia、前导图标、快捷键与 dividerBefore 危险操作分隔组。",
      file: "context-menu/artwork-card.tsx",
      Demo: ContextMenuArtworkCardDemo,
      directory: false,
    },
    {
      slug: "disabled",
      name: "只读锁定与禁用项",
      description: "在只读内容上保留可复制动作，并禁用受权限保护的编辑与删除项。",
      file: "context-menu/disabled.tsx",
      Demo: ContextMenuDisabledDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "ContextMenuActionItem[]",
      defaultValue: "—",
      description:
        "动作列表，每项支持 label、icon、shortcut、checked、dividerBefore、disabled、destructive。",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / (open: boolean) => void",
      defaultValue: "false",
      description: "受控或非受控菜单展开状态。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用整个右键触发区域。",
    },
  ],
  accessibility: ["右键与长按均可打开，菜单项保留方向键导航、Escape 关闭与分隔线语义。"],
};
