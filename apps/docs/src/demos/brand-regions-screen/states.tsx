"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { BrandRegionsScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BRAND_REGIONS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function BrandRegionsScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="品牌地域表现页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <BrandRegionsScreen
        status={status}
        data={status === "success" ? BRAND_REGIONS_SAMPLE_DATA : undefined}
        error="全球地域可见度汇总接口超时，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
