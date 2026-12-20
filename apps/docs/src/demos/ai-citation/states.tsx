"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AiCitation, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ARCHITECTURE_CITATION_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiCitationStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  return (
    <div className="mx-auto grid w-full max-w-2xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AiCitation
        title="知识库引用溯源"
        status={status}
        data={status === "success" ? ARCHITECTURE_CITATION_DATA : undefined}
        error="检索服务超时，未能获取引用片段。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次回答没有匹配的参考文档" }}
      />
    </div>
  );
}
