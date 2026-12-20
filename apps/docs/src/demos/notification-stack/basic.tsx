"use client";

/**
 * 示例：NotificationStack 叠放三张产品通知。
 * 已关闭列表受控：点关闭或操作按钮后首卡向右上滑出，后排卡片依次补位；全部消除后出现重置入口。
 */
import { Alert, Button, NotificationStack } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { PRODUCT_NOTIFICATIONS } from "./data";

export default function NotificationStackBasicDemo() {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [showMaintenance, setShowMaintenance] = useState(false);
  const empty = dismissedIds.length >= PRODUCT_NOTIFICATIONS.length;

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <NotificationStack
        className="w-full"
        data={PRODUCT_NOTIFICATIONS}
        dismissedIds={dismissedIds}
        onDismissedIdsChange={setDismissedIds}
        onAction={(id) => setShowMaintenance(id === "maintenance")}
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
            setDismissedIds([]);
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
