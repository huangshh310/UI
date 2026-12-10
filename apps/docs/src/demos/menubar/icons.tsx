"use client";

/**
 * 示例：行首图标与 destructive 命令，图标与勾选指示器共用 16px 对齐网格。
 */
import { Menubar, type MenubarMenu } from "@matt-ui/ui";
import { Copy, ExternalLink, FilePlus2, FolderOpen, Scissors, Trash2 } from "lucide-react";

const MENUS: MenubarMenu[] = [
  {
    id: "file",
    label: "文件",
    items: [
      {
        id: "new",
        label: "新建文件",
        shortcut: "⌘N",
        icon: <FilePlus2 className="size-3.5" />,
      },
      {
        id: "open",
        label: "打开文件夹…",
        shortcut: "⌘O",
        icon: <FolderOpen className="size-3.5" />,
      },
      { type: "separator", id: "s1" },
      {
        id: "reveal",
        label: "在访达中显示",
        icon: <ExternalLink className="size-3.5" />,
      },
      {
        id: "delete",
        label: "移到废纸篓",
        destructive: true,
        icon: <Trash2 className="size-3.5" />,
      },
    ],
  },
  {
    id: "edit",
    label: "编辑",
    items: [
      { id: "cut", label: "剪切", shortcut: "⌘X", icon: <Scissors className="size-3.5" /> },
      { id: "copy", label: "复制", shortcut: "⌘C", icon: <Copy className="size-3.5" /> },
      {
        type: "checkbox",
        id: "multi",
        label: "多光标模式",
        defaultChecked: false,
      },
    ],
  },
];

export default function MenubarIconsDemo() {
  return <Menubar menus={MENUS} />;
}
