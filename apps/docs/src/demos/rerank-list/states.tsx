"use client";

import { RerankList, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CLASSIC_RERANK_QUERIES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function RerankListStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[480px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <RerankList
        autoPlay={false}
        topK={2}
        model={{ id: "bge-rerank", name: "BGE Reranker", subtitle: "交叉编码器" }}
        status={status}
        data={status === "success" ? CLASSIC_RERANK_QUERIES : undefined}
        error="重排服务请求超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前查询尚未返回重排候选" }}
      />
    </div>
  );
}
