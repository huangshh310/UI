"use client";

import {
  Avatar,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Menu,
} from "@matt-ui/ui";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";

export default function CardWithMenuDemo() {
  const [status, setStatus] = useState("最新批注 · 5 分钟前");

  return (
    <Card variant="elevated" className="w-full max-w-md">
      <CardHeader>
        <CardTitle>视觉样本审校清单</CardTitle>
        <CardDescription>汇总深浅双主题对比度、动效减缓策略与移动端排版验证结论。</CardDescription>
        <CardAction>
          <Menu
            align="end"
            trigger={
              <Button size="icon" variant="ghost" aria-label="卡片更多操作">
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </Button>
            }
            items={[
              { id: "pin", label: "置顶到看板", onSelect: () => setStatus("已置顶到工坊看板") },
              {
                id: "share",
                label: "复制协作链接",
                onSelect: () => setStatus("已复制只读审校链接"),
              },
              {
                id: "archive",
                label: "归档本轮记录",
                destructive: true,
                onSelect: () => setStatus("已移入历史归档"),
              },
            ]}
          />
        </CardAction>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-2 pt-0">
        <span className="text-xs text-muted-foreground">{status}</span>
        <Badge variant="outline" size="sm">
          3 项待确认
        </Badge>
      </CardContent>
      <CardFooter muted>
        <div className="flex items-center gap-2">
          <Avatar name="林澈" fallback="林" size="sm" />
          <span className="text-xs font-medium text-foreground">林澈 · 设计负责</span>
        </div>
        <Button size="sm" variant="outline">
          进入审校
        </Button>
      </CardFooter>
    </Card>
  );
}
