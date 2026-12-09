"use client";

import { Badge, Card, Collapsible } from "@matt-ui/ui";
import { Flame } from "lucide-react";

const PARAMS = [
  { label: "素烧升温曲线", value: "820°C · 6h" },
  { label: "还原焰保温段", value: "1280°C · 45min" },
  { label: "自然冷却开窑", value: "低于 90°C" },
] as const;

export default function CollapsibleSettingsCardDemo() {
  return (
    <Card className="w-full max-w-md overflow-hidden">
      <Collapsible
        defaultOpen
        triggerClassName="px-4 py-3.5"
        contentClassName="border-t border-border/70 bg-muted/25"
        trigger={
          <span className="flex items-center justify-between gap-2 pr-2">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
              <Flame className="size-4 text-info" aria-hidden="true" />
              <span>电窑烧制高级参数</span>
            </span>
            <Badge variant="outline" size="sm">
              3 项配置
            </Badge>
          </span>
        }
      >
        <dl className="m-0 flex flex-col gap-2 px-1 pt-2 text-xs">
          {PARAMS.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">{item.label}</dt>
              <dd className="m-0 font-mono font-medium text-foreground tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </Collapsible>
    </Card>
  );
}
