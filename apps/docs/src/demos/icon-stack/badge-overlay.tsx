/**
 * 示例：用圆形徽标替代裸图标，覆盖在主色大尺寸的 IconStack 上。
 */
"use client";

import { IconStack } from "@matt-ui/ui";
import { Check } from "lucide-react";

export default function IconStackBadgeDemo() {
  return (
    <IconStack aria-hidden="true" size="lg" tone="primary" className="h-24 w-22">
      <span className="flex size-8 items-center justify-center rounded-full border border-solid border-border bg-background text-primary shadow-xs">
        <Check className="size-4" />
      </span>
    </IconStack>
  );
}
