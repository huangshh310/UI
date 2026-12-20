"use client";

import { Badge, ContextMenu } from "@matt-ui/ui";
import { useState } from "react";
import { buildCanvasItems, INITIAL_CANVAS_FLAGS, type CanvasFlags } from "./data";

export default function ContextMenuCanvasViewDemo() {
  const [flags, setFlags] = useState<CanvasFlags>(INITIAL_CANVAS_FLAGS);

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
