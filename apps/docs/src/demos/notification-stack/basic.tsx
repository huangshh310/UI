"use client";

/**
 * 示例：NotificationStack 叠放三张产品通知。
 * 点关闭或操作按钮后首卡向右上滑出，后排卡片依次补位；全部消除后出现重置入口。
 */
import { Button, NotificationStack } from "@matt-ui/ui";
import type { NotificationStackItem } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

const NOTIFICATIONS: NotificationStackItem[] = [
  {
    id: "dark-mode",
    badge: "NEW",
    title: "深色模式上线",
    description: "所有界面现在跟随系统主题，也可以在设置中手动选择。",
    actionLabel: "试一下",
  },
  {
    id: "maintenance",
    badge: "NOTICE",
    title: "计划内维护",
    description: "我们将在周日 02:00 至 03:00 UTC 短暂离线，你的数据保持安全。",
    actionLabel: "查看状态",
    actionHref: "https://example.com/status",
    tone: "warning",
  },
  {
    id: "digest",
    badge: "NEW",
    title: "每周摘要已就绪",
    description: "本周智能体完成了 12 项任务，节省约 4.5 小时。",
    actionLabel: "阅读摘要",
    tone: "success",
  },
];

export default function NotificationStackBasicDemo() {
  const [round, setRound] = useState(0);
  const [dismissed, setDismissed] = useState(0);
  const empty = dismissed >= NOTIFICATIONS.length;

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <NotificationStack
        key={round}
        className="w-full"
        notifications={NOTIFICATIONS}
        onDismiss={() => setDismissed((count) => count + 1)}
      />
      {empty && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setRound((value) => value + 1);
            setDismissed(0);
          }}
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          重新堆叠
        </Button>
      )}
    </div>
  );
}
