"use client";

/**
 * 示例：模拟一次真实的智能体回合 —— 相位按真实工作序自动轮转，
 * 也可以点击相位芯片手动钉住某一个相位观察编排细节。
 */
import { TurnDots, type TurnDotsPhase } from "@matt-ui/ui";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

/** 一次典型回合的相位推进顺序与停留时长（毫秒） */
const SCRIPT: { phase: TurnDotsPhase; action: string; ms: number }[] = [
  { phase: "thinking", action: "梳理问题与上下文", ms: 2600 },
  { phase: "read", action: "阅读 src/turn-dots.tsx", ms: 2000 },
  { phase: "search", action: "检索相关类型定义", ms: 1800 },
  { phase: "write", action: "写入修改后的实现", ms: 2400 },
  { phase: "execute", action: "运行测试套件", ms: 2200 },
  { phase: "compacting", action: "压缩对话上下文", ms: 1800 },
];

const PHASE_ORDER: TurnDotsPhase[] = [
  "thinking",
  "read",
  "search",
  "write",
  "execute",
  "compacting",
];

/** 状态条：点阵 + 当前动作文案 + 自动轮转开关，模拟会话头部 */
const StatusBar = ({
  step,
  auto,
  onToggleAuto,
}: {
  step: (typeof SCRIPT)[number];
  auto: boolean;
  onToggleAuto: () => void;
}) => (
  <div className="flex w-full items-center gap-3 rounded-xl border border-solid border-border bg-card/80 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
    <TurnDots phase={step.phase} size={16} />
    <div className="flex min-w-0 flex-col">
      <span className="font-mono text-xs font-medium text-foreground">{step.phase}</span>
      <span className="truncate text-[11px] text-muted-foreground">{step.action}…</span>
    </div>
    <button
      type="button"
      aria-pressed={auto}
      onClick={onToggleAuto}
      className="ml-auto inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-card px-2.5 font-sans text-[11px] font-medium text-foreground transition-colors outline-none hover:bg-secondary focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/12"
    >
      {auto ? (
        <Pause aria-hidden="true" className="size-3" />
      ) : (
        <Play aria-hidden="true" className="size-3" />
      )}
      <span>{auto ? "自动轮转" : "已钉住"}</span>
    </button>
  </div>
);

/** 相位芯片组：点击钉住某个相位 */
const PhaseChips = ({
  active,
  onPick,
}: {
  active: TurnDotsPhase;
  onPick: (phase: TurnDotsPhase) => void;
}) => (
  <div className="flex flex-wrap items-center justify-center gap-1.5">
    {PHASE_ORDER.map((phase) => {
      const isActive = phase === active;
      return (
        <button
          key={phase}
          type="button"
          aria-pressed={isActive}
          onClick={() => onPick(phase)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid px-2.5 py-1 font-mono text-[11px] transition-colors outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset ${
            isActive
              ? "border-border bg-card text-foreground shadow-xs dark:border-white/12"
              : "border-transparent bg-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <TurnDots phase={phase} size={10} />
          {phase}
        </button>
      );
    })}
  </div>
);

export default function TurnDotsInteractiveDemo() {
  const [stepIndex, setStepIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const step = SCRIPT[stepIndex] ?? SCRIPT[0]!;

  useEffect(() => {
    if (!auto) return;
    const timer = window.setTimeout(() => {
      setStepIndex((n) => (n + 1) % SCRIPT.length);
    }, step.ms);
    return () => window.clearTimeout(timer);
    // step.ms 已随 stepIndex 变化，stepIndex 本身无需重复列入
  }, [auto, step.ms]);

  const pick = (phase: TurnDotsPhase) => {
    const idx = SCRIPT.findIndex((item) => item.phase === phase);
    if (idx >= 0) setStepIndex(idx);
    setAuto(false);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 py-2">
      <StatusBar step={step} auto={auto} onToggleAuto={() => setAuto((v) => !v)} />
      <PhaseChips active={step.phase} onPick={pick} />
    </div>
  );
}
