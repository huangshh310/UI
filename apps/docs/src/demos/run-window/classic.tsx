"use client";

import { RunWindow } from "@matt-ui/motion";
import { useState } from "react";

const RANGE = [540, 1020] as const;
const PHASES = [
  { now: 600, label: "即将开始" },
  { now: 780, label: "运行中" },
  { now: 900, label: "已完成" },
] as const;

export function RunWindowClassic() {
  const [span, setSpan] = useState<[number, number]>([630, 840]);
  const [phaseIdx, setPhaseIdx] = useState(1);
  const current = PHASES[phaseIdx] ?? PHASES[1];

  return (
    <div className="mx-auto w-full max-w-[31.25rem]">
      <RunWindow
        surface="classic"
        title="维护窗口"
        label="全量索引重建"
        agent={{ id: "indexer", name: "索引代理" }}
        range={RANGE}
        start={span[0]}
        end={span[1]}
        now={current.now}
        step={15}
        actionLabel={`时段：${current.label}`}
        onChange={(nextStart: number, nextEnd: number) => setSpan([nextStart, nextEnd])}
        onAction={() => setPhaseIdx((i) => (i + 1) % PHASES.length)}
      />
    </div>
  );
}
