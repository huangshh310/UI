"use client";

import {
  ComputerUse,
  type ComputerUseData,
  type ComputerUseSessionStatus,
  type ComputerUseStepKind,
} from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalBrowserSession {
  worker: { code: string; title: string; engine: string; accent: string };
  targetUrl: string;
  phase: ComputerUseSessionStatus;
  pointer: { leftPct: number; topPct: number; taps: number };
  action: { type: ComputerUseStepKind; summary: string; target: string };
  stepIndex: number;
  stepTotal: number;
}

const EXTERNAL_SESSION: ExternalBrowserSession = {
  worker: {
    code: "ops-navigator",
    title: "工单巡航智能体",
    engine: "视觉模型 v5",
    accent: "var(--ui-palette-teal)",
  },
  targetUrl: "console.studio.example/workspace/rules",
  phase: "running",
  pointer: { leftPct: 68, topPct: 46, taps: 3 },
  action: {
    type: "select",
    summary: "启用自动派单规则",
    target: "优先级 P1 通道",
  },
  stepIndex: 4,
  stepTotal: 5,
};

const adaptExternalSession = (raw: ExternalBrowserSession): ComputerUseData => ({
  agent: {
    id: raw.worker.code,
    name: raw.worker.title,
    model: raw.worker.engine,
    color: raw.worker.accent,
  },
  url: raw.targetUrl,
  status: raw.phase,
  cursor: {
    x: raw.pointer.leftPct,
    y: raw.pointer.topPct,
    click: raw.pointer.taps,
  },
  step: {
    kind: raw.action.type,
    label: raw.action.summary,
    detail: raw.action.target,
  },
  progress: {
    current: raw.stepIndex,
    total: raw.stepTotal,
  },
});

const PHASE_BUTTONS: readonly { id: ComputerUseSessionStatus; label: string }[] = [
  { id: "running", label: "运行中" },
  { id: "done", label: "已完成" },
  { id: "failed", label: "已停止" },
];

export default function ComputerUseAdapterDemo() {
  const [phase, setPhase] = useState<ComputerUseSessionStatus>("running");

  return (
    <div className="mx-auto flex w-full max-w-[620px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap justify-center gap-2">
        {PHASE_BUTTONS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={phase === item.id ? "primary" : "outline"}
            onClick={() => setPhase(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <ComputerUse data={{ ...EXTERNAL_SESSION, phase }} adapter={adaptExternalSession}>
        <div className="flex h-full flex-col items-center justify-center bg-card px-5 text-center">
          <p className="m-0 text-xs font-semibold text-foreground">自动派单路由规则</p>
          <p className="mt-1 mb-0 text-[11px] text-muted-foreground">
            外部会话数据结构经 adapter 映射后实时驱动视口与步骤进度。
          </p>
        </div>
      </ComputerUse>
    </div>
  );
}
