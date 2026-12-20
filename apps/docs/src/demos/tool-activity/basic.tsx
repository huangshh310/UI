"use client";

import { ToolActivity, type ActivityDay, type ActivityTool } from "@matt-ui/motion";
import { useState } from "react";

const TOOLS: readonly ActivityTool[] = [
  { id: "search", name: "知识检索" },
  { id: "code", name: "代码执行" },
  { id: "git", name: "Git 操作" },
  { id: "web", name: "网页抓取" },
];

const DAYS: readonly ActivityDay[] = [
  { label: "周一", counts: { search: 34, code: 18, git: 9, web: 12 } },
  { label: "周二", counts: { search: 42, code: 26, git: 14, web: 8 } },
  { label: "周三", counts: { search: 28, code: 31, git: 11, web: 15 } },
  { label: "周四", counts: { search: 51, code: 22, git: 19, web: 10 } },
  { label: "周五", counts: { search: 39, code: 29, git: 16, web: 14 } },
  { label: "周六", counts: { search: 14, code: 8, git: 4, web: 6 } },
  { label: "周日", counts: { search: 19, code: 12, git: 5, web: 9 } },
];

export function ToolActivityBasic() {
  const [clicked, setClicked] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[38rem] flex-col gap-2">
      <ToolActivity
        actionLabel="导出周报"
        days={DAYS}
        onAction={() => setClicked((v) => !v)}
        title="近 7 日工具调用活跃度"
        tools={TOOLS}
        unit="次调用"
      />
      {clicked ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          已生成近 7 日工具调用统计 CSV 报告。
        </p>
      ) : null}
    </div>
  );
}
