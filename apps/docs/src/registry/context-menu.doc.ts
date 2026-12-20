/**
 * ContextMenu 的文档数据：示例清单、API 表格、可访问性说明。
 */
import ContextMenuArtworkCardDemo from "@/demos/context-menu/artwork-card";
import { ContextMenuBasic } from "@/demos/context-menu/basic";
import ContextMenuCanvasViewDemo from "@/demos/context-menu/canvas-view";
import ContextMenuDisabledDemo from "@/demos/context-menu/disabled";
import ContextMenuFilesClassicDemo from "@/demos/context-menu/files-classic";
import ContextMenuFilesCleanDemo from "@/demos/context-menu/files-clean";
import type { ComponentDoc } from "./registry.types";

export const CONTEXT_MENU_DOC: ComponentDoc = {
  slug: "context-menu",
  name: "ContextMenu",
  description:
    "由右键或长按区域触发的上下文动作菜单，支持按命中目标动态解析菜单项、Clean / Classic 双表面、级联子菜单、复选/单选组与危险操作。",
  category: "navigation",
  registryName: "context-menu",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { ContextMenu } from "@/components/ui/context-menu";

export function Demo() {
  return (
    <ContextMenu
      surface="clean"
      items={[
        { id: "copy", label: "复制", shortcut: "⌘C" },
        { id: "move", label: "移动到", children: [{ id: "archive", label: "归档" }] },
        { type: "separator", id: "sep" },
        { id: "delete", label: "删除", destructive: true },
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
      slug: "files-clean",
      name: "Clean · 动态目标文件卡片与空白区菜单",
      description:
        "单个 ContextMenu 包裹整个文件列表：右键文件行弹出文件操作、移动到子菜单与置顶开关；右键下方空白区弹出新建与排序菜单。",
      file: "context-menu/files-clean.tsx",
      Demo: ContextMenuFilesCleanDemo,
      directory: false,
    },
    {
      slug: "files-classic",
      name: "Classic · 双阴影文件上下文菜单",
      description:
        'surface="classic" 风格：14px 圆角、双层阴影与 34px 行高，右键文件行与空白区动态切换上下文操作。',
      file: "context-menu/files-classic.tsx",
      Demo: ContextMenuFilesClassicDemo,
      directory: false,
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
      type: "ContextMenuItemNode[] | ((target: HTMLElement | null) => ContextMenuItemNode[])",
      defaultValue: "必填",
      description:
        "静态菜单项树，或按右键命中 DOM 元素动态返回菜单项树的函数；支持 action、checkbox、radio-group、group、separator、submenu。",
    },
    {
      name: "surface",
      type: '"default" | "clean" | "classic"',
      defaultValue: '"default"',
      description: "视觉表面；clean 与 classic 将复选/单选对勾置于右侧以保留行首图标。",
    },
    {
      name: "title / header / empty",
      type: "ReactNode | ((target) => ReactNode) / ReactNode / ReactNode",
      defaultValue: "—",
      description: "顶部标题（支持随命中目标动态生成）、自定义头部与空态文案。",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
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
  accessibility: [
    "右键、长按与键盘 ContextMenu / Shift+F10 均可触发，并同步解析当前焦点或命中元素。",
    "菜单项保留 menuitem / menuitemcheckbox / menuitemradio 语义、方向键导航、子菜单展开与 Escape 关闭。",
    "弹层进出动效遵循 prefers-reduced-motion 降级。",
  ],
};
