"use client";

/**
 * 示例：AiLoadingState 3×3 光学余晖点阵编排（Drive / Dots / Orbit / Surfer）与三种真实落位形态。
 */
import { AiLoadingState, type AiLoadingPattern } from "@matt-ui/ui";
import { Pause, Play } from "lucide-react";
import { useState } from "react";

const PATTERNS: { id: AiLoadingPattern; label: string; verb: string; detail: string }[] = [
  { id: "drive", label: "Drive", verb: "推演中", detail: "正在分析 6 个关联模块与类型契约" },
  { id: "dots", label: "Dots", verb: "检索中", detail: "正在扫描 18 份设计规范与语义 Token" },
  { id: "orbit", label: "Orbit", verb: "规划中", detail: "正在编排多步骤工具调用与校验顺序" },
  { id: "surfer", label: "Surfer", verb: "生成中", detail: "正在流式组织结构化回答与代码示例" },
];

const LIVE_STEPS = ["正在梳理上下文", "正在核对类型契约", "正在组织结构化回答"];

const PatternControls = ({
  pattern,
  paused,
  onPattern,
  onTogglePause,
}: {
  pattern: AiLoadingPattern;
  paused: boolean;
  onPattern: (next: AiLoadingPattern) => void;
  onTogglePause: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-center gap-2">
    <div className="inline-flex items-center gap-0.5 rounded-full border border-solid border-border bg-muted/65 p-1 dark:border-white/10 dark:bg-white/[0.04]">
      {PATTERNS.map((item) => {
        const active = item.id === pattern;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onPattern(item.id)}
            className={`cursor-pointer rounded-full border border-solid px-3 py-1 font-sans text-xs font-medium transition-colors outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset ${
              active
                ? "border-border bg-card text-foreground shadow-xs dark:border-white/12 dark:bg-card"
                : "border-transparent bg-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
    <button
      type="button"
      aria-pressed={paused}
      onClick={onTogglePause}
      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-card px-3 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/12"
    >
      {paused ? (
        <Play aria-hidden="true" className="size-3" />
      ) : (
        <Pause aria-hidden="true" className="size-3" />
      )}
      <span>{paused ? "继续" : "暂停"}</span>
    </button>
  </div>
);

export default function AiLoadingStateBasicDemo() {
  const [pattern, setPattern] = useState<AiLoadingPattern>("orbit");
  const [paused, setPaused] = useState(false);
  const current = PATTERNS.find((item) => item.id === pattern) ?? PATTERNS[0]!;

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 py-2">
      <div className="flex w-full flex-col items-center gap-3.5">
        <AiLoadingState
          key={`inline-${pattern}`}
          pattern={pattern}
          variant="inline"
          size="md"
          steps={LIVE_STEPS}
          paused={paused}
        />
        <AiLoadingState
          key={`pill-${pattern}`}
          pattern={pattern}
          variant="pill"
          size="sm"
          label={current.verb}
          paused={paused}
        />
        <AiLoadingState
          key={`card-${pattern}`}
          pattern={pattern}
          variant="card"
          size="md"
          label={current.verb}
          detail={current.detail}
          paused={paused}
          className="w-full"
        />
      </div>
      <PatternControls
        pattern={pattern}
        paused={paused}
        onPattern={setPattern}
        onTogglePause={() => setPaused((v) => !v)}
      />
    </div>
  );
}
