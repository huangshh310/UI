"use client";

/**
 * 示例：模拟一次真实的智能体回合完成。
 * 点击「完成回合」把 completedAt 钉在此刻并换新 turnId，庆祝随即播放一遍；
 * 播放记录按 turnId 记忆——同一个 id 永远不会重播，
 * 试试在播放中途切换变体或折叠展开，都不会看到第二次庆祝。
 */
import { TurnCelebration, type TurnCelebrationVariant } from "@matt-ui/ui";
import { PartyPopper } from "lucide-react";
import { useState } from "react";

const PLAN = [
  { id: "p1", label: "梳理需求" },
  { id: "p2", label: "设计接口" },
  { id: "p3", label: "实现核心逻辑" },
  { id: "p4", label: "补齐测试" },
  { id: "p5", label: "提交变更" },
];

const chipClass = (active: boolean): string =>
  `inline-flex h-8 cursor-pointer items-center rounded-full border border-solid px-3 font-mono text-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring ${
    active
      ? "border-border bg-card text-foreground shadow-xs dark:border-white/12"
      : "border-transparent text-muted-foreground hover:text-foreground"
  }`;

/** 控制条：完成回合、变体切换与折叠展开 */
const Controls = ({
  variant,
  collapsed,
  onFinish,
  onVariant,
  onToggleCollapsed,
}: {
  variant: TurnCelebrationVariant;
  collapsed: boolean;
  onFinish: () => void;
  onVariant: (variant: TurnCelebrationVariant) => void;
  onToggleCollapsed: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-center gap-2">
    <button
      type="button"
      onClick={onFinish}
      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 font-sans text-xs font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <PartyPopper aria-hidden="true" className="size-3.5" />
      完成回合
    </button>
    {(["steps", "constellation"] as const).map((v) => (
      <button
        key={v}
        type="button"
        aria-pressed={variant === v}
        onClick={() => onVariant(v)}
        className={chipClass(variant === v)}
      >
        {v}
      </button>
    ))}
    <button
      type="button"
      aria-pressed={collapsed}
      onClick={onToggleCollapsed}
      className="inline-flex h-8 cursor-pointer items-center rounded-full border border-solid border-transparent px-3 font-sans text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
    >
      {collapsed ? "展开（重挂载不重播）" : "折叠"}
    </button>
  </div>
);

/** 回合卡片：标题行 + 庆祝本体（或引导文案） */
const TurnCard = ({
  turn,
  completedAt,
  variant,
  collapsed,
}: {
  turn: number;
  completedAt: number | undefined;
  variant: TurnCelebrationVariant;
  collapsed: boolean;
}) => (
  <div className="flex w-full flex-col gap-2 rounded-xl border border-solid border-border bg-card/70 px-5 py-4 dark:border-white/10 dark:bg-white/[0.03]">
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm font-medium text-foreground">第 {Math.max(turn, 1)} 回合</span>
      <span className="text-[11px] text-muted-foreground">
        {completedAt === undefined ? "尚未完成——完成后才开始庆祝" : "已完成"}
      </span>
    </div>
    {!collapsed && turn > 0 && (
      <TurnCelebration
        key={turn}
        turnId={`interactive-turn-${turn}`}
        completedAt={completedAt}
        steps={PLAN}
        variant={variant}
      />
    )}
    {!collapsed && turn === 0 && (
      <span className="text-xs text-muted-foreground">
        点击「完成回合」，观察编号步骤错峰点亮成勾选、余烬升起。
      </span>
    )}
  </div>
);

export default function TurnCelebrationInteractiveDemo() {
  const [turn, setTurn] = useState(0);
  const [completedAt, setCompletedAt] = useState<number | undefined>(undefined);
  const [variant, setVariant] = useState<TurnCelebrationVariant>("steps");
  const [collapsed, setCollapsed] = useState(false);

  const finishTurn = () => {
    setCompletedAt(Date.now());
    setTurn((n) => n + 1);
  };

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4 py-2">
      <Controls
        variant={variant}
        collapsed={collapsed}
        onFinish={finishTurn}
        onVariant={setVariant}
        onToggleCollapsed={() => setCollapsed((v) => !v)}
      />
      <TurnCard turn={turn} completedAt={completedAt} variant={variant} collapsed={collapsed} />
      <p className="max-w-md text-center text-[11px] leading-relaxed text-muted-foreground">
        一次性语义：庆祝只属于完成于 4 秒新鲜窗口内的回合。 折叠再展开（React
        重挂载）、切换变体，同一 turnId 都不会重播。
      </p>
    </div>
  );
}
