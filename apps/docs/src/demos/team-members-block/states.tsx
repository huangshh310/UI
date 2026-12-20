"use client";

/**
 * 示例：status 驱动成员区域的加载、空、错误与成功态，标题栏在各状态下保持可见。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { TeamMembersBlock, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { TEAM_MEMBERS, TEAM_ROLES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function TeamMembersBlockStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  return (
    <div className="grid w-full justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <TeamMembersBlock
        status={status}
        data={status === "success" ? TEAM_MEMBERS : undefined}
        roles={TEAM_ROLES}
        error="成员服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "工作区还没有成员" }}
      />
    </div>
  );
}
