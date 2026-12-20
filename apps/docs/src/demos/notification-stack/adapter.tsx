"use client";

/**
 * 示例：data 直接传入后端原始响应，adapter 转换为 NotificationStackItem[]，并以 labels 覆盖文案。
 */
import { NotificationStack } from "@matt-ui/ui";
import { INBOX_API_RESPONSE, toNotificationItems } from "./data";

export default function NotificationStackAdapterDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center">
      <NotificationStack
        className="w-full"
        data={INBOX_API_RESPONSE}
        adapter={toNotificationItems}
        labels={{ empty: "You're all caught up", dismiss: (title) => `Dismiss: ${title}` }}
      />
    </div>
  );
}
