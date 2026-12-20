"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { HeroBentoBlock, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { HERO_BENTO_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function HeroBentoBlockStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <HeroBentoBlock
        compact
        headline="特性区按状态切换，首屏标题保持可见"
        subheadline="status 只作用于 Bento 特性网格。"
        status={status}
        data={status === "success" ? HERO_BENTO_DATA : undefined}
        error="特性内容加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "还没有配置特性卡" }}
      />
    </div>
  );
}
