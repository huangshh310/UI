"use client";

/**
 * 示例：自动播放的 agent transcript —— 工具调用按真实节奏逐条出现，
 * 进行中的行扫光并走秒计时，完成后动词翻转为过去时；第 7 步失败、第 9 步复测成功。
 * 顶部「折叠连续调用」开关把相邻同动词的行折叠成汇总行（ToolCallLineGroup）。
 */
import {
  ToolCallLine,
  ToolCallLineGroup,
  type ToolCallLineStatus,
  type ToolCallVerb,
} from "@matt-ui/ui";
import { useEffect, useMemo, useState } from "react";

/** 脚本中的一步：到达时刻（毫秒）、动词、宾语、驻留时长与最终状态 */
interface ScriptStep {
  at: number;
  verb: ToolCallVerb;
  object: string;
  holdMs: number;
  outcome: "done" | "error";
}

const SCRIPT: ScriptStep[] = [
  { at: 0, verb: "think", object: "梳理分页改造范围", holdMs: 1400, outcome: "done" },
  { at: 1600, verb: "search", object: "cursor pagination", holdMs: 1100, outcome: "done" },
  { at: 2900, verb: "read", object: "src/pager.ts", holdMs: 900, outcome: "done" },
  { at: 4000, verb: "read", object: "src/list.tsx", holdMs: 900, outcome: "done" },
  { at: 5100, verb: "edit", object: "src/pager.ts", holdMs: 1500, outcome: "done" },
  { at: 6800, verb: "edit", object: "src/list.tsx", holdMs: 1300, outcome: "done" },
  { at: 8300, verb: "run", object: "pnpm test", holdMs: 2600, outcome: "error" },
  { at: 11100, verb: "edit", object: "src/pager.ts", holdMs: 1100, outcome: "done" },
  { at: 12400, verb: "run", object: "pnpm test", holdMs: 2400, outcome: "done" },
  { at: 15000, verb: "write", object: "scripts/migrate-cursors.ts", holdMs: 1300, outcome: "done" },
];

const SCRIPT_END = Math.max(...SCRIPT.map((s) => s.at + s.holdMs));

/**  transcript 中的一行：单行调用或一组待折叠的同动词连续调用 */
interface TranscriptLine {
  key: string;
  verb: ToolCallVerb;
  object: string;
  status: ToolCallLineStatus;
  startedAt: number;
}

/** 依据播放进度推导每步的状态：未到 holding 期内为 running，之后落为结局态 */
const statusOf = (step: ScriptStep, elapsed: number): ToolCallLineStatus => {
  if (elapsed < step.at + step.holdMs) return "running";
  return step.outcome;
};

/** 把相邻同动词的完成行折叠成一组（折叠开关开启时使用） */
const foldConsecutive = (lines: TranscriptLine[]): TranscriptLine[][] => {
  const groups: TranscriptLine[][] = [];
  for (const line of lines) {
    const prev = groups[groups.length - 1];
    const canFold =
      prev &&
      prev[0]?.verb === line.verb &&
      line.status !== "running" &&
      prev[0]?.status !== "running";
    if (canFold) prev.push(line);
    else groups.push([line]);
  }
  return groups;
};

export default function ToolCallLineAgentRunDemo() {
  const [elapsed, setElapsed] = useState(0);
  const [fold, setFold] = useState(true);
  // 播放基准时刻：useState 惰性初始化允许捕获挂载时刻；重播时重置，useMemo 内只做纯派生
  const [epoch, setEpoch] = useState(() => Date.now());

  const done = elapsed >= SCRIPT_END;

  // 播放循环：250ms 粒度推进 transcript 时钟，播完后定格并停表；
  // epoch 不进依赖——重播只重置 elapsed 与计时基准，定时器无需重建
  useEffect(() => {
    if (done) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => Math.min(prev + 250, SCRIPT_END));
    }, 250);
    return () => window.clearInterval(timer);
  }, [done]);

  const lines: TranscriptLine[] = useMemo(
    () =>
      SCRIPT.filter((step) => elapsed >= step.at).map((step, index) => ({
        key: `${index}`,
        verb: step.verb,
        object: step.object,
        status: statusOf(step, elapsed),
        // 计时基准对齐 transcript 时钟：该步在脚本时间轴上出现时刻对应的墙钟时间
        startedAt: epoch + step.at,
      })),
    [elapsed, epoch],
  );

  const folded = useMemo(() => foldConsecutive(lines), [lines]);

  const replay = () => {
    setEpoch(Date.now());
    setElapsed(0);
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <DemoToolbar
        fold={fold}
        done={done}
        onToggleFold={() => setFold((v) => !v)}
        onReplay={replay}
      />
      <TranscriptView lines={lines} folded={folded} />
    </div>
  );
}

/** 演示工具条：折叠开关、重播按钮与完成标记 */
const DemoToolbar = ({
  fold,
  done,
  onToggleFold,
  onReplay,
}: {
  fold: boolean;
  done: boolean;
  onToggleFold: () => void;
  onReplay: () => void;
}) => (
  <div className="flex items-center gap-2">
    <button
      type="button"
      aria-pressed={fold}
      onClick={onToggleFold}
      className="inline-flex h-7 cursor-pointer items-center rounded-full border border-solid border-border bg-card px-2.5 font-sans text-[11px] font-medium text-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring dark:border-white/12"
    >
      {fold ? "折叠连续调用：开" : "折叠连续调用：关"}
    </button>
    <button
      type="button"
      onClick={onReplay}
      className="inline-flex h-7 cursor-pointer items-center rounded-full border border-solid border-border bg-card px-2.5 font-sans text-[11px] font-medium text-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring dark:border-white/12"
    >
      重播
    </button>
    {done && <span className="font-mono text-[11px] text-muted-foreground">transcript 完成</span>}
  </div>
);

/** 一行 transcript：单行渲染 ToolCallLine，多行同动词折叠为 ToolCallLineGroup */
const FoldedGroup = ({ group }: { group: TranscriptLine[] }) => {
  const first = group[0]!;
  if (group.length === 1 || first.status === "running") {
    return group.map((line) => (
      <ToolCallLine
        key={line.key}
        verb={line.verb}
        object={line.object}
        status={line.status}
        startedAt={line.status === "running" ? line.startedAt : undefined}
      />
    ));
  }
  return (
    <ToolCallLineGroup
      items={group.map((line) => ({ verb: line.verb, object: line.object, status: line.status }))}
    />
  );
};

/** transcript 面板：按折叠后的分组渲染，空态提示等待 */
const TranscriptView = ({
  lines,
  folded,
}: {
  lines: TranscriptLine[];
  folded: TranscriptLine[][];
}) => (
  <div className="rounded-xl border border-solid border-border bg-card/60 px-4 py-3 dark:border-white/10">
    {folded.map((group) => (
      <FoldedGroup key={group[0]?.key} group={group} />
    ))}
    {lines.length === 0 && (
      <p className="m-0 py-1 font-sans text-[13px] text-muted-foreground/60">等待第一条调用到达…</p>
    )}
  </div>
);
