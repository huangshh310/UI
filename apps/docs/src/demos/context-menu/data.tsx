import type { ContextMenuActionItem, ContextMenuItemNode } from "@matt-ui/ui";
import { Copy, Download, Lock, Pencil, Share2, Sparkles, Trash2 } from "lucide-react";

export const BASIC_CONTEXT_ITEMS: ContextMenuItemNode[] = [
  { id: "rename", label: "重命名" },
  { id: "copy", label: "复制路径" },
];

export interface CanvasFlags {
  grid: boolean;
  snap: boolean;
  ruler: boolean;
}

export const INITIAL_CANVAS_FLAGS: CanvasFlags = {
  grid: true,
  snap: true,
  ruler: false,
};

export const buildCanvasItems = (
  flags: CanvasFlags,
  onUpdate: (next: CanvasFlags) => void,
): ContextMenuActionItem[] => [
  {
    id: "grid",
    label: "显示点阵参考网格",
    shortcut: "⌘'",
    checked: flags.grid,
    onSelect: () => onUpdate({ ...flags, grid: !flags.grid }),
  },
  {
    id: "snap",
    label: "开启像素吸附对齐",
    shortcut: "⇧S",
    checked: flags.snap,
    onSelect: () => onUpdate({ ...flags, snap: !flags.snap }),
  },
  {
    id: "ruler",
    label: "显示边距标尺",
    shortcut: "⇧R",
    checked: flags.ruler,
    onSelect: () => onUpdate({ ...flags, ruler: !flags.ruler }),
  },
  {
    id: "reset",
    label: "恢复默认画布视角",
    dividerBefore: true,
    shortcut: "⌘0",
    onSelect: () => onUpdate(INITIAL_CANVAS_FLAGS),
  },
];

export const buildArtworkItems = (onNotice: (text: string) => void): ContextMenuActionItem[] => [
  {
    id: "preset",
    label: "应用青釉滤镜",
    icon: <Sparkles className="size-3.5" />,
    onSelect: () => onNotice("已应用青釉胶片预设"),
  },
  {
    id: "copy",
    label: "复制高清原图",
    icon: <Copy className="size-3.5" />,
    shortcut: "⌘C",
    onSelect: () => onNotice("已复制 2400×1600 原图到剪贴板"),
  },
  {
    id: "share",
    label: "生成审校分享链接",
    icon: <Share2 className="size-3.5" />,
    onSelect: () => onNotice("已生成 7 天有效审校链接"),
  },
  {
    id: "download",
    label: "导出 TIFF 归档",
    icon: <Download className="size-3.5" />,
    shortcut: "⌘E",
    onSelect: () => onNotice("正在导出 coast-archive.tiff"),
  },
  {
    id: "delete",
    label: "移入废纸篓",
    icon: <Trash2 className="size-3.5" />,
    dividerBefore: true,
    destructive: true,
    shortcut: "⌫",
    onSelect: () => onNotice("已将样本移入废纸篓"),
  },
];

export const buildReadonlyArchiveItems = (
  onAction: (message: string) => void,
): ContextMenuItemNode[] => [
  {
    id: "copy-id",
    label: "复制归档编号",
    icon: <Copy className="size-3.5" />,
    shortcut: "⌘C",
    onSelect: () => onAction("已复制归档编号 #GLZ-2026-11"),
  },
  {
    id: "rename",
    label: "重命名（只读锁定）",
    icon: <Pencil className="size-3.5" />,
    disabled: true,
  },
  {
    id: "remove",
    label: "彻底删除（需管理员权限）",
    icon: <Trash2 className="size-3.5" />,
    dividerBefore: true,
    destructive: true,
    disabled: true,
  },
];

export const ARCHIVE_LOCK_ICON = (
  <Lock className="size-4 text-muted-foreground" aria-hidden="true" />
);
