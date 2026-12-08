/**
 * 示例：IconStack 的基本用法——默认尺寸与中性色调，叠层上放一枚小图标。
 */
"use client";

import { IconStack } from "@matt-ui/ui";
import { Layers } from "lucide-react";

export default function IconStackBasicDemo() {
  return (
    <IconStack aria-hidden="true">
      <Layers className="size-4" />
    </IconStack>
  );
}
