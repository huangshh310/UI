/**
 * 示例：soft 与 solid 的语义色调——填充与描边派生自 currentColor，
 * 一个文字色类即可整体换色。
 */
"use client";

import { IconTile } from "@matt-ui/ui";
import { Sparkles } from "lucide-react";

const TONES = [
  { label: "主色", className: "text-primary" },
  { label: "成功", className: "text-success" },
  { label: "警告", className: "text-warning" },
  { label: "危险", className: "text-destructive" },
];

export default function IconTileTonesDemo() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      {(["soft", "solid"] as const).map((variant) => (
        <div key={variant} className="flex flex-col items-center gap-3">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {variant}
          </span>
          <div className="flex items-center gap-3">
            {TONES.map(({ label, className }) => (
              <div key={label} className="flex flex-col items-center gap-1.5">
                <IconTile variant={variant} size="lg" className={className}>
                  <Sparkles />
                </IconTile>
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
