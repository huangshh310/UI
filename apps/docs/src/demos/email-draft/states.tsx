"use client";

/**
 * 示例：EmailDraft 的数据状态——助手起草中（加载）、暂无草稿（空）、草稿服务失败（错误）与成功。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { EmailDraft, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { RENEWAL_DRAFT, RENEWAL_TONES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function EmailDraftStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <EmailDraft
        aria-label="续费草稿状态示例"
        className="w-full"
        status={status}
        data={status === "success" ? RENEWAL_DRAFT : undefined}
        tones={RENEWAL_TONES}
        error="草稿服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onSend={() => {}}
        labels={{ loading: "续费助手正在起草", empty: "续费助手还没有生成草稿" }}
      />
    </div>
  );
}
