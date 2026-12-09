"use client";

import {
  Badge,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@matt-ui/ui";

const SURFACES = [
  {
    variant: "default",
    title: "Default",
    badge: "默认",
    desc: "发丝边框与顶边微光，适合通用信息容器。",
  },
  {
    variant: "elevated",
    title: "Elevated",
    badge: "抬升",
    desc: "柔和多层漫射微影，用于核心聚焦面板。",
  },
  {
    variant: "subtle",
    title: "Subtle",
    badge: "柔和",
    desc: "轻量浅灰底面，适合内嵌分组与次级模块。",
  },
] as const;

export default function CardVariantsDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
      {SURFACES.map((item) => (
        <Card key={item.variant} variant={item.variant}>
          <CardHeader>
            <CardTitle>{item.title}</CardTitle>
            <CardDescription>{item.desc}</CardDescription>
            <CardAction>
              <Badge variant="outline" size="sm">
                {item.badge}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="pt-0 font-mono text-xs text-muted-foreground">
            variant=&quot;{item.variant}&quot;
          </CardContent>
        </Card>
      ))}
      <div className="rounded-2xl border border-border/50 bg-[radial-gradient(circle_at_18%_25%,color-mix(in_oklab,var(--ui-signal)_26%,transparent),transparent_58%),radial-gradient(circle_at_84%_80%,color-mix(in_oklab,var(--ui-info)_20%,transparent),transparent_55%)] p-2">
        <Card variant="glass" className="h-full">
          <CardHeader>
            <CardTitle>Glass</CardTitle>
            <CardDescription>半透明磨砂浮层材质，贴合渐变与摄影背景。</CardDescription>
            <CardAction>
              <Badge variant="outline" size="sm">
                磨砂
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="pt-0 font-mono text-xs text-muted-foreground">
            variant=&quot;glass&quot;
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
