/**
 * 示例：IconStack 的三档尺寸，叠层与内部图标等比缩放。
 */
"use client";

import { IconStack } from "@matt-ui/ui";
import type { LucideIcon } from "lucide-react";
import { Archive, Layers, Package } from "lucide-react";
import type { IconStackSize } from "@matt-ui/ui";

const SIZES: { size: IconStackSize; label: string; icon: LucideIcon; iconClass: string }[] = [
  { size: "sm", label: "Small", icon: Archive, iconClass: "size-3.5" },
  { size: "md", label: "Default", icon: Package, iconClass: "size-4" },
  { size: "lg", label: "Large", icon: Layers, iconClass: "size-6" },
];

export default function IconStackSizesDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-8">
      {SIZES.map(({ size, label, icon: Icon, iconClass }) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <IconStack aria-hidden="true" size={size}>
            <Icon className={iconClass} />
          </IconStack>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}
