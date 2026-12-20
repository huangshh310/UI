"use client";

import { PromptLibrary, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { PROMPT_TEMPLATES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function PromptLibraryStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[620px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <PromptLibrary
        title="团队提示词库"
        status={status}
        data={status === "success" ? PROMPT_TEMPLATES : undefined}
        error="提示词仓库接口连接超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        onUse={() => {}}
        labels={{ empty: "当前空间下还没有保存提示词模板" }}
      />
    </div>
  );
}
