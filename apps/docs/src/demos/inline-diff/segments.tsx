"use client";

import { InlineDiff, type DiffSegment } from "@matt-ui/ui";

const changes: DiffSegment[] = [
  { type: "equal", text: "本周五，" },
  { type: "change", remove: "我们计划对", insert: "" },
  { type: "equal", text: "数据服务" },
  { type: "change", remove: "进行维护", insert: "将暂停十分钟" },
  { type: "equal", text: "。请在维护前保存报表" },
  { type: "change", remove: "", insert: "，以免丢失未提交的修改" },
  { type: "equal", text: "。" },
];

export const InlineDiffSegments = () => (
  <InlineDiff
    className="max-w-[520px]"
    surface="classic"
    label="维护通知 · 明确影响范围"
    changes={changes}
  />
);
