"use client";

/**
 * 示例：ParallelAttempts 的加载、空、错误与成功状态；标题栏在各状态下保持可见。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { ParallelAttempts, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CLASSIC_ATTEMPTS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ParallelAttemptsStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[660px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ParallelAttempts
        className="w-full"
        title="并行评测"
        task="优化订单锁并发重试逻辑"
        status={status}
        data={status === "success" ? CLASSIC_ATTEMPTS : undefined}
        error="评测服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "还没有发起并行尝试" }}
      />
    </div>
  );
}
