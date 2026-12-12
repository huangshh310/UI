"use client";

/**
 * 示例：ContextRing 交互调参。
 * 拖动滑块调整已用量，观察环形表盘的弧线过渡与水位着色变化；
 * 拖动配速刻度，对比消耗超前/落后的提示；「立即压缩」把用量压回 40%。
 */
import { ContextRing, Slider } from "@matt-ui/ui";
import { useState } from "react";

const MAX = 200_000;

/** 调参滑块组：已用量与配速刻度 */
const Controls = ({
  value,
  paceAt,
  onValue,
  onPace,
}: {
  value: number;
  paceAt: number;
  onValue: (next: number) => void;
  onPace: (next: number) => void;
}) => (
  <div className="flex w-full flex-col gap-4">
    <Slider
      label="已用上下文"
      value={value}
      min={0}
      max={MAX}
      step={1000}
      onValueChange={(next) => onValue(typeof next === "number" ? next : next[0])}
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

export const ContextRingInteractive = () => {
  const [value, setValue] = useState(118_000);
  const [paceAt, setPaceAt] = useState(45);
  const [compactCount, setCompactCount] = useState(0);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      {/* 模拟会话工具条：环形表盘嵌在行内 */}
      <div className="flex w-full items-center gap-2 rounded-xl border border-solid border-border bg-card px-3 py-2.5 dark:border-white/10">
        <ContextRing
          value={value}
          max={MAX}
          paceAt={paceAt / 100}
          onCompact={() => {
            setValue(Math.round(value * 0.4));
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

      <Controls value={value} paceAt={paceAt} onValue={setValue} onPace={setPaceAt} />
    </div>
  );
};
