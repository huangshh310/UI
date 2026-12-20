"use client";

/**
 * 示例：ContextRing 交互调参。
 */
import { ContextRing, Slider } from "@matt-ui/ui";
import { useState } from "react";
import { CONTEXT_RING_MAX } from "./data";

const Controls = ({
  used,
  paceAt,
  onUsed,
  onPace,
}: {
  used: number;
  paceAt: number;
  onUsed: (next: number) => void;
  onPace: (next: number) => void;
}) => (
  <div className="flex w-full flex-col gap-4">
    <Slider
      label="已用上下文"
      value={used}
      min={0}
      max={CONTEXT_RING_MAX}
      step={1000}
      onValueChange={(next) => onUsed(typeof next === "number" ? next : next[0])}
      showValue
      formatValue={(v) => `${(v / 1000).toFixed(0)}K`}
      tone="signal"
    />
    <Slider
      label="配速刻度（按时间均匀消耗的参考水位）"
      value={paceAt}
      min={0}
      max={100}
      step={1}
      onValueChange={(next) => onPace(typeof next === "number" ? next : next[0])}
      showValue
      formatValue={(v) => `${v}%`}
    />
  </div>
);

const ContextRingInteractive = () => {
  const [used, setUsed] = useState(118_000);
  const [paceAt, setPaceAt] = useState(45);
  const [compactCount, setCompactCount] = useState(0);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <div className="flex w-full items-center gap-2 rounded-xl border border-solid border-border bg-card px-3 py-2.5 dark:border-white/10">
        <ContextRing
          data={{ used, max: CONTEXT_RING_MAX, paceAt: paceAt / 100 }}
          onCompact={(current) => {
            setUsed(Math.round(current.used * 0.4));
            setCompactCount((count) => count + 1);
          }}
          details={
            compactCount > 0 ? (
              <span className="text-xs text-muted-foreground">已压缩 {compactCount} 次</span>
            ) : undefined
          }
        />
        <span className="text-sm text-foreground">matt-pro · 会话进行中</span>
        <span className="ml-auto text-xs text-muted-foreground">点击表盘可压缩</span>
      </div>

      <Controls used={used} paceAt={paceAt} onUsed={setUsed} onPace={setPaceAt} />
    </div>
  );
};

export default ContextRingInteractive;
