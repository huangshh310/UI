/**
 * 示例：IconStack 的四种语义色调。
 * 色调只决定层片描边与地面投影；内部图标的颜色需要给子元素自己的类名。
 */
"use client";

import { IconStack } from "@matt-ui/ui";
import type { IconStackTone } from "@matt-ui/ui";
import { Sparkles } from "lucide-react";

const TONES: { tone: IconStackTone; label: string; iconClass?: string }[] = [
  { tone: "neutral", label: "中性" },
  { tone: "primary", label: "主色", iconClass: "text-primary" },
  { tone: "success", label: "成功", iconClass: "text-success" },
  { tone: "warning", label: "警告", iconClass: "text-warning" },
];

export default function IconStackTonesDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-7">
      {TONES.map(({ tone, label, iconClass }) => (
        <div key={tone} className="flex flex-col items-center gap-2">
          <IconStack aria-hidden="true" tone={tone}>
            <Sparkles className={iconClass ? `size-4 ${iconClass}` : "size-4"} />
          </IconStack>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}
