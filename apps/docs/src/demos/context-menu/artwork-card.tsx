"use client";

import { Card, CardContent, CardMedia, ContextMenu, type ContextMenuActionItem } from "@matt-ui/ui";
import { Copy, Download, Share2, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";

const buildArtworkItems = (onNotice: (text: string) => void): ContextMenuActionItem[] => [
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

export default function ContextMenuArtworkCardDemo() {
  const [notice, setNotice] = useState("在摄影样本卡片上右键呼出动作菜单");

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-2.5">
      <ContextMenu items={buildArtworkItems(setNotice)}>
        <Card variant="interactive" size="sm" className="w-full cursor-context-menu">
          <CardMedia aspect="video">
            <img src="/demos/ai-image-reveal/coast.jpg" alt="海岸灰雾摄影样本" />
          </CardMedia>
          <CardContent className="flex items-center justify-between py-2.5">
            <span className="text-xs font-medium text-foreground">coast-archive.jpg</span>
            <span className="font-mono text-[11px] text-muted-foreground">右键操作</span>
          </CardContent>
        </Card>
      </ContextMenu>
      <p className="m-0 text-xs text-muted-foreground">{notice}</p>
    </div>
  );
}
