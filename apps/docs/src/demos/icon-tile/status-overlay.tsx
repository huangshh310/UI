/**
 * 示例：凸起表面的 Globe 贴片右上角钉一枚状态点，
 * 页面色描边环把状态点从贴片中切出来。
 */
"use client";

import { IconTile } from "@matt-ui/ui";
import { Check, Globe } from "lucide-react";

export default function IconTileStatusDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <div className="flex flex-col items-center gap-2">
        <div className="relative">
          <IconTile variant="elevated" size="xl" radius="full">
            <Globe />
          </IconTile>
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 size-3.5 rounded-full bg-success ring-2 ring-background"
          />
        </div>
        <span className="text-sm text-muted-foreground">在线</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="relative">
          <IconTile variant="elevated" size="xl" radius="full">
            <Check />
          </IconTile>
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground ring-2 ring-background"
          >
            3
          </span>
        </div>
        <span className="text-sm text-muted-foreground">计数徽章</span>
      </div>
    </div>
  );
}
