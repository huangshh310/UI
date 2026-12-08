/**
 * 示例：五档尺寸底部对齐对比，盒体与图标按同一比例联动缩放。
 */
"use client";

import { IconTile } from "@matt-ui/ui";
import type { IconTileSize } from "@matt-ui/ui";
import { Package } from "lucide-react";

const SIZES: IconTileSize[] = ["xs", "sm", "default", "lg", "xl"];

export default function IconTileSizesDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <IconTile variant="elevated" size={size}>
            <Package />
          </IconTile>
          <span className="text-sm text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  );
}
