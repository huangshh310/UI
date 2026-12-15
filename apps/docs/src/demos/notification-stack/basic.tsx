"use client";

/**
 * 示例：NotificationStack 叠放三张产品通知。
 * 点关闭或操作按钮后首卡向右上滑出，后排卡片依次补位；全部消除后出现重置入口。
 */
import { Alert, Button, NotificationStack } from "@matt-ui/ui";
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
    description: "本周日将进行一小时的系统维护，请提前保存工作。",
    actionLabel: "查看状态",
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
  const [showMaintenance, setShowMaintenance] = useState(false);
  const empty = dismissed >= NOTIFICATIONS.length;

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <NotificationStack
        key={round}
        className="w-full"
        notifications={NOTIFICATIONS}
        onAction={(id) => setShowMaintenance(id === "maintenance")}
        onDismiss={() => setDismissed((count) => count + 1)}
      />
      <div aria-live="polite" className="w-full empty:hidden">
        {showMaintenance && (
          <Alert
            title="维护状态：已计划（示例）"
            description="周日 02:00 至 03:00 UTC 服务暂停，期间无法登录或同步。已保存的数据不受影响。"
            onDismiss={() => setShowMaintenance(false)}
          />
        )}
      </div>
      {empty && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setRound((value) => value + 1);
            setDismissed(0);
            setShowMaintenance(false);
          }}
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          重新堆叠
        </Button>
      )}
    </div>
  );
}
