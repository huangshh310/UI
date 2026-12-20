"use client";

import { CostWaterfall, type CostMode, type CostStep } from "@matt-ui/ui";
import { useEffect, useRef, useState } from "react";
import { formatUsd, RUN_STEPS } from "./data";

const stages = [0, 1400, 5200, 8100, 9600, 10700, 11200];
const finish = stages[stages.length - 1]!;
const highlights = [11800, 14000, 14400, 16800, 17600];

function currentChildren(children: CostStep[], remaining: number) {
  const nested: CostStep[] = [];
  for (const child of children) {
    const length = child.duration ?? 0;
    if (remaining < length) {
      nested.push(currentStep(child, remaining / length));
      break;
    }
    nested.push(child);
    remaining -= length;
  }
  return nested;
}

const currentStep = (step: CostStep, progress: number): CostStep => {
  const { children, duration, cost, tokensOut } = step;
  const elapsed = Math.round((duration ?? 0) * progress);
  return {
    ...step,
    status: "running",
    duration: elapsed,
    tokensOut: tokensOut && Math.round(tokensOut * progress),
    cost: cost && cost * (step.tokensIn ? 0.45 + 0.55 * progress : progress),
    output: undefined,
    error: undefined,
    children: children && currentChildren(children, elapsed),
  };
};

function visibleSteps(elapsed: number) {
  if (elapsed >= finish) return RUN_STEPS;
  const index = stages.findIndex((start) => start > elapsed) - 1;
  const start = stages[index]!;
  const progress = (elapsed - start) / (stages[index + 1]! - start);
  return [...RUN_STEPS.slice(0, index), currentStep(RUN_STEPS[index]!, progress)];
}

function useRunReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [manual, setManual] = useState(false);
  const ended = elapsed >= finish;

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = () => {
      if (motion.matches) {
        setManual(true);
        setElapsed(finish);
      }
    };
    reduce();
    motion.addEventListener("change", reduce);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", reduce);
    };
  }, []);

  useEffect(() => {
    if (!visible || (ended && manual)) return;
    const next = ended ? highlights.find((time) => time > elapsed)! : elapsed + 200;
    const timer = window.setTimeout(() => setElapsed(next === 17600 ? 0 : next), next - elapsed);
    return () => clearTimeout(timer);
  }, [elapsed, ended, manual, visible]);

  return { root, elapsed, ended, stop: () => setManual(true) };
}

const CostWaterfallBasic = () => {
  const { root, elapsed, ended, stop } = useRunReplay();
  const [mode, setMode] = useState<CostMode>();
  const [collapsed, setCollapsed] = useState<string[]>();
  const [openId, setOpenId] = useState<string | null>();
  const folded = collapsed ?? (elapsed >= 5800 ? ["research"] : []);

  function takeOver() {
    stop();
    setCollapsed(folded);
  }

  return (
    <div
      ref={root}
      className="flex min-h-[510px] w-full min-w-0 max-w-[756px] items-center max-sm:-mx-5 max-sm:w-[calc(100%+2.5rem)] max-sm:shrink-0"
    >
      <CostWaterfall
        data={{
          task: "模型 API 计费对比报告",
          runStatus: ended ? "done" : "running",
          steps: visibleSteps(elapsed),
        }}
        formatValue={formatUsd}
        onPointerEnter={stop}
        onFocusCapture={takeOver}
        onPointerDownCapture={takeOver}
        mode={mode ?? (elapsed >= 14400 && elapsed < 16800 ? "tokens" : "cost")}
        onModeChange={setMode}
        collapsed={folded}
        onCollapsedChange={setCollapsed}
        openId={
          openId === undefined ? (elapsed >= 11800 && elapsed < 14000 ? "write" : null) : openId
        }
        onOpenChange={setOpenId}
      />
    </div>
  );
};

export default CostWaterfallBasic;
