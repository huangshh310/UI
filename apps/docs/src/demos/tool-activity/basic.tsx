"use client";

import { ToolActivity, type ActivityDay, type ActivityTool } from "@matt-ui/motion";
import { useEffect, useState } from "react";

const TOOLS: readonly ActivityTool[] = [
  { id: "search", name: "知识检索" },
  { id: "code", name: "代码执行" },
  { id: "git", name: "Git 操作" },
  { id: "sql", name: "SQL 查询" },
  { id: "web", name: "网页抓取" },
];

const INITIAL_DAYS: readonly ActivityDay[] = [
  { label: "14", counts: { search: 22, code: 12, git: 6, sql: 10, web: 8 } },
  { label: "15", counts: { search: 34, code: 18, git: 9, sql: 14, web: 12 } },
  { label: "16", counts: { search: 28, code: 24, git: 11, sql: 18, web: 7 } },
  { label: "17", counts: { search: 41, code: 20, git: 14, sql: 22, web: 15 } },
  { label: "18", counts: { search: 36, code: 29, git: 12, sql: 16, web: 11 } },
  { label: "19", counts: { search: 18, code: 11, git: 5, sql: 9, web: 6 } },
  { label: "20", counts: { search: 24, code: 14, git: 7, sql: 12, web: 9 } },
  { label: "21", counts: { search: 48, code: 31, git: 16, sql: 25, web: 18 } },
  { label: "22", counts: { search: 52, code: 27, git: 19, sql: 21, web: 14 } },
  { label: "23", counts: { search: 39, code: 34, git: 15, sql: 28, web: 17 } },
  { label: "24", counts: { search: 45, code: 22, git: 13, sql: 19, web: 12 } },
  { label: "25", counts: { search: 31, code: 19, git: 10, sql: 15, web: 9 } },
  { label: "26", counts: { search: 44, code: 28, git: 17, sql: 24, web: 16 } },
  { label: "27", counts: { search: 26, code: 18, git: 11, sql: 16, web: 13 } },
];

export function ToolActivityBasic() {
  const [days, setDays] = useState<readonly ActivityDay[]>(INITIAL_DAYS);
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDays((prev) =>
        prev.map((d, idx) =>
          idx === prev.length - 1
            ? {
                ...d,
                counts: {
                  ...d.counts,
                  search: (d.counts.search ?? 0) + 2,
                  code: (d.counts.code ?? 0) + 1,
                },
              }
            : d,
        ),
      );
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[31.25rem] flex-col gap-2">
      <ToolActivity
        actionLabel="查看"
        days={days}
        onAction={() => setClicked((v) => !v)}
        title="研究代理工具活跃度"
        tools={TOOLS}
        unit="次调用"
      />
      {clicked ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          已生成近 14 日工具调用统计明细。
        </p>
      ) : null}
    </div>
  );
}
