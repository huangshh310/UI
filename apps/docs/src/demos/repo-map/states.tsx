"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { type DataStatus, RepoMap } from "@matt-ui/ui";
import { useState } from "react";
import { REPO_MAP_CLASSIC_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function RepoMapStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[780px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <RepoMap
        title="acme/web"
        branch="feat/session-rotation"
        status={status}
        data={status === "success" ? REPO_MAP_CLASSIC_DATA : undefined}
        error="无法连接代码索引服务，请检查分支权限后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前分支尚无已索引的源码文件" }}
      />
    </div>
  );
}
