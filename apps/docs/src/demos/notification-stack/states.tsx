"use client";

/**
 * 示例：NotificationStack 的加载、空、错误与成功状态。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { NotificationStack, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { PRODUCT_NOTIFICATIONS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function NotificationStackStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <NotificationStack
        className="w-full"
        status={status}
        data={status === "success" ? PRODUCT_NOTIFICATIONS : undefined}
        error="通知服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onAction={() => {}}
        labels={{ empty: "你已读完所有通知" }}
      />
    </div>
  );
}
