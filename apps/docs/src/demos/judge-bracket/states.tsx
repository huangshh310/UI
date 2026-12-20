"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { JudgeBracket, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { NOTICE_CONTENDERS, NOTICE_STREAM } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function JudgeBracketStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  return (
    <div className="mx-auto grid w-full min-w-0 max-w-[680px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <JudgeBracket
        className="w-full"
        title="通知评审"
        task="写一条报表维护公告"
        status={status}
        data={
          status === "success"
            ? { contenders: NOTICE_CONTENDERS, verdicts: Object.fromEntries(NOTICE_STREAM) }
            : undefined
        }
        error="评审服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "还没有提交候选方案" }}
      />
    </div>
  );
}
