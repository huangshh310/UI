"use client";

import { Badge, ContextMenu, type ContextMenuActionItem } from "@matt-ui/ui";
import { useState } from "react";

interface CanvasFlags {
  grid: boolean;
  snap: boolean;
  ruler: boolean;
}

const buildCanvasItems = (
  flags: CanvasFlags,
  setFlags: React.Dispatch<React.SetStateAction<CanvasFlags>>,
): ContextMenuActionItem[] => [
  {
    id: "grid",
    label: "显示点阵参考网格",
    shortcut: "⌘'",
    checked: flags.grid,
    onSelect: () => setFlags((prev) => ({ ...prev, grid: !prev.grid })),
  },
  {
    id: "snap",
    label: "开启像素吸附对齐",
    shortcut: "⇧S",
    checked: flags.snap,
    onSelect: () => setFlags((prev) => ({ ...prev, snap: !prev.snap })),
  },
  {
    id: "ruler",
    label: "显示边距标尺",
    shortcut: "⇧R",
    checked: flags.ruler,
    onSelect: () => setFlags((prev) => ({ ...prev, ruler: !prev.ruler })),
  },
  {
    id: "reset",
    label: "恢复默认画布视角",
    dividerBefore: true,
    shortcut: "⌘0",
    onSelect: () => setFlags({ grid: true, snap: true, ruler: false }),
  },
];

export default function ContextMenuCanvasViewDemo() {
  const [flags, setFlags] = useState<CanvasFlags>({ grid: true, snap: true, ruler: false });

  return (
    <ContextMenu items={buildCanvasItems(flags, setFlags)}>
      <div
        className={`flex h-40 w-full max-w-md flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border px-6 text-center transition-colors ${
          flags.grid
            ? "bg-[radial-gradient(circle,var(--ui-input)_1px,transparent_1px)] bg-[length:16px_16px]"
            : "bg-card"
        }`}
      >
        <p className="m-0 text-sm font-medium text-foreground">右键画布切换视图选项</p>
        <div className="flex flex-wrap justify-center gap-1.5">
          <Badge variant={flags.grid ? "signal" : "outline"} size="sm">
            网格：{flags.grid ? "开" : "关"}
          </Badge>
          <Badge variant={flags.snap ? "secondary" : "outline"} size="sm">
            吸附：{flags.snap ? "开" : "关"}
          </Badge>
          <Badge variant={flags.ruler ? "secondary" : "outline"} size="sm">
            标尺：{flags.ruler ? "开" : "关"}
          </Badge>
        </div>
      </div>
    </ContextMenu>
  );
}
