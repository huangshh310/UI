"use client";

import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Separator,
} from "@matt-ui/ui";
import { Check } from "lucide-react";

const PERKS = [
  "每周不限次预约自然光影棚与陶艺拉坯工位",
  "免费使用 12 组天然矿釉样本与高温电窑烧制额度",
  "优先参与季度独立设计师闭门分享会",
] as const;

export default function CardWorkshopPassDemo() {
  return (
    <Card
      variant="elevated"
      className="w-full max-w-sm border-signal/35 shadow-[inset_0_1px_0_var(--ui-specular),0_14px_34px_-12px_color-mix(in_oklab,var(--ui-signal)_28%,transparent)]"
    >
      <CardHeader>
        <CardTitle>Studio Pass · 季度驻留</CardTitle>
        <CardDescription>为独立创作者与小型设计团队准备的弹性空间通行证。</CardDescription>
        <CardAction>
          <Badge variant="signal" size="sm">
            热门
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 pt-0">
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-3xl font-semibold tracking-tight text-foreground tabular-nums">
            ¥480
          </span>
          <span className="text-xs text-muted-foreground">/ 季度</span>
        </div>
        <Separator />
        <ul className="m-0 flex list-none flex-col gap-2 p-0 text-xs text-foreground">
          {PERKS.map((perk) => (
            <li key={perk} className="flex items-start gap-2">
              <Check className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />
              <span>{perk}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button variant="signal" className="w-full">
          申请季度驻留
        </Button>
      </CardFooter>
    </Card>
  );
}
