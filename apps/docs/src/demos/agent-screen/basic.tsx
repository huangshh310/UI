"use client";

import { AgentScreen, type AgentScreenStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SCREEN_DEMO_FRAMES, type ScreenDemoFrame } from "./data";

const SandboxCanvas = ({ frame, isTakeover }: { frame: ScreenDemoFrame; isTakeover: boolean }) => (
  <div className="flex size-full flex-col justify-between bg-foreground/95 p-4 text-background sm:p-5">
    <div className="flex items-center justify-between gap-2 border-b border-solid border-background/12 pb-2.5">
      <span className="text-xs font-medium text-background">华东仓 · 智能补货工作台</span>
      <span className="rounded-md border border-solid border-background/15 bg-background/8 px-2 py-0.5 font-mono text-[10px] text-background/80">
        {frame.filter}
      </span>
    </div>
    <div className="grid grid-cols-3 gap-2">
      {frame.metrics.map((m) => (
        <div
          key={m.label}
          className="rounded-lg border border-solid border-background/12 bg-background/5 p-2.5"
        >
          <div className="text-[10px] text-background/65">{m.label}</div>
          <div
            className={`mt-1 font-mono text-sm font-medium tabular-nums ${m.accent ?? "text-background"}`}
          >
            {m.value}
          </div>
        </div>
      ))}
    </div>
    <div className="flex flex-col gap-1.5">
      {frame.rows.map((row) => (
        <div
          key={row.sku}
          className={`flex items-center justify-between rounded-lg border border-solid px-2.5 py-1.5 text-[11px] ${
            row.highlight
              ? "border-background/25 bg-background/10 text-background"
              : "border-background/8 bg-background/4 text-background/80"
          }`}
        >
          <span className="truncate font-medium">{row.sku}</span>
          <span className="flex shrink-0 items-center gap-2 font-mono text-[10.5px] tabular-nums">
            <span className="text-background/65">{row.stock}</span>
            <span className={row.highlight ? "text-warning" : "text-background/65"}>
              {row.status}
            </span>
          </span>
        </div>
      ))}
    </div>
    <div className="flex items-center justify-end border-t border-solid border-background/10 pt-2 font-mono text-[10px] text-background/60">
      <span>{isTakeover ? "Interactive · 手动输入已开启" : "60 FPS · 只读推流"}</span>
    </div>
  </div>
);

export default function AgentScreenBasicDemo() {
  const [status, setStatus] = useState<AgentScreenStatus>("working");
  const [stepIdx, setStepIdx] = useState(SCREEN_DEMO_FRAMES.length - 1);
  const frame = SCREEN_DEMO_FRAMES[stepIdx] ?? SCREEN_DEMO_FRAMES[0]!;

  return (
    <div className="w-full max-w-2xl">
      <AgentScreen
        status={status}
        title="智能体电脑"
        mode="browser"
        loadingLabel="正在连接隔离浏览器沙盒"
        allowTakeover
        cursor={frame.cursor}
        steps={SCREEN_DEMO_FRAMES}
        currentStep={stepIdx}
        onStepChange={setStepIdx}
        onStatusChange={setStatus}
      >
        <SandboxCanvas frame={frame} isTakeover={status === "takeover"} />
      </AgentScreen>
    </div>
  );
}
