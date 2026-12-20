"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { CaseModel, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { REFUND_CASE } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function CaseModelStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[572px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <CaseModel
        className="w-full"
        status={status}
        data={status === "success" ? [REFUND_CASE] : undefined}
        error="案件服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        loop={false}
        labels={{ empty: "当前没有需要处理的案件" }}
      />
    </div>
  );
}
