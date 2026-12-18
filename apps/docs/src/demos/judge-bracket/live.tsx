"use client";

import { JudgeBracket, type Contender, type JudgeVerdict } from "@matt-ui/ui";
import { useState } from "react";

const answers: Contender[] = [
  { id: "brief", name: "简短通知", output: "今晚 22 点暂停导出。" },
  { id: "window", name: "维护时间", output: "今晚 22:00 至 22:30 暂停导出，其他功能照常使用。" },
  {
    id: "action",
    name: "操作指引",
    output: "今晚 22:00 至 22:30 暂停导出。如需报表，请提前下载。",
  },
  { id: "reason", name: "说明原因", output: "因数据迁移，今晚将暂停部分服务。" },
];

const stream: [string, JudgeVerdict][] = [
  ["0:0", { winner: "window", reason: "同时说明了结束时间与影响范围。" }],
  ["0:1", { winner: "action", reason: "读者能据此提前准备报表。" }],
  ["1:0", { winner: "action", reason: "保留完整维护时段，还给出了可立即执行的建议。" }],
];

export function JudgeBracketLive() {
  const [count, setCount] = useState(0);
  const finished = count === stream.length;
  return (
    <div className="mx-auto w-full min-w-0 max-w-[680px]">
      <JudgeBracket
        title="通知评审"
        task="写一条报表维护公告"
        contenders={answers}
        verdicts={Object.fromEntries(stream.slice(0, count))}
        judging={stream[count]?.[0]}
      />
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          className="min-h-8 cursor-pointer rounded-lg bg-foreground px-3 text-xs text-card hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
          onClick={() => setCount(finished ? 0 : count + 1)}
        >
          {finished ? "重新评审" : "接收下一条裁决"}
        </button>
      </div>
    </div>
  );
}
