/**
 * 示例：五种表面形态并排对比，同一枚图标下的表面质感差异。
 */
"use client";

import { IconTile } from "@matt-ui/ui";
import type { IconTileVariant } from "@matt-ui/ui";
import { Package } from "lucide-react";

const VARIANTS: { variant: IconTileVariant; label: string }[] = [
  { variant: "outline", label: "描边" },
  { variant: "elevated", label: "凸起" },
  { variant: "soft", label: "柔色" },
  { variant: "solid", label: "实心" },
  { variant: "frame", label: "画框" },
];

export default function IconTileVariantsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      {VARIANTS.map(({ variant, label }) => (
        <div key={variant} className="flex flex-col items-center gap-2">
          <IconTile variant={variant} size="lg">
            <Package />
          </IconTile>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}
