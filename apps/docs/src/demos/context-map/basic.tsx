"use client";

/**
 * 示例：ContextMap 以矩形树图展示 200k 窗口的占用，tile 面积正比 token 数、按类别着色。
 * 「添加一轮对话」让对话与工具结果块增长，布局平滑滑动、用量数字滚动；
 * 「立即压缩」先让早期对话闪烁，随后合并为摘要块，释放的窗口回到斜纹空闲区。
 */
import { ContextMap } from "@matt-ui/ui";
import type { ContextMapBlock } from "@matt-ui/ui";
import { useEffect, useRef, useState } from "react";

const LIMIT = 200_000;

const FIXED_BLOCKS: ContextMapBlock[] = [
  {
    id: "system",
    label: "系统提示",
    kind: "system",
    tokens: 12_800,
    detail: "角色、工具约定与输出格式",
  },
  {
    id: "tools",
    label: "工具定义",
    kind: "tools",
    tokens: 14_800,
    detail: "14 个工具的 JSON Schema",
  },
  {
    id: "memory",
    label: "项目记忆",
    kind: "memory",
    tokens: 9_400,
    detail: "工作区约定与常用术语",
  },
  {
    id: "files",
    label: "检索文档",
    kind: "file",
    tokens: 25_800,
    detail: "结账修复相关的两份源码",
    children: [
      { id: "checkout-ts", label: "checkout.ts", kind: "file", tokens: 8_200 },
      { id: "payment-ts", label: "payment.ts", kind: "file", tokens: 17_600 },
    ],
  },
];

interface Turn {
  id: string;
  user: number;
  assistant: number;
  result?: { id: string; label: string; tokens: number };
}

const INITIAL_TURNS: Turn[] = [
  {
    id: "turn-1",
    user: 2_100,
    assistant: 5_800,
    result: { id: "result-1", label: "测试运行 · 20×", tokens: 22_400 },
  },
  { id: "turn-2", user: 1_600, assistant: 4_300 },
];

let turnSeq = 3;
const nextTurn = (): Turn => ({
  id: `turn-${turnSeq++}`,
  user: 1_200 + Math.round(Math.random() * 900),
  assistant: 3_400 + Math.round(Math.random() * 2_200),
  result:
    turnSeq % 2 === 0
      ? {
          id: `result-${turnSeq}`,
          label: "搜索结果",
          tokens: 6_000 + Math.round(Math.random() * 9_000),
        }
      : undefined,
});

const turnBlocks = (turns: Turn[], compacting: boolean): ContextMapBlock[] =>
  turns.flatMap((turn, index) => {
    const stale = compacting && index < turns.length - 1;
    const chat: ContextMapBlock = {
      id: turn.id,
      label: `第 ${index + 1} 轮对话`,
      kind: "chat",
      tokens: turn.user + turn.assistant,
      detail: "用户提问与助手回复",
      compacting: stale,
    };
    const result: ContextMapBlock[] = turn.result
      ? [
          {
            id: turn.result.id,
            label: turn.result.label,
            kind: "result",
            tokens: turn.result.tokens,
            detail: "工具返回的原始输出",
            compacting: stale,
          },
        ]
      : [];
    return [chat, ...result];
  });

const BTN =
  "inline-flex h-7 cursor-pointer items-center rounded-lg border border-solid border-border/75 bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10";

/** 演示状态：轮次追加、压缩计时与摘要块生成，卸载时清理计时器 */
const useDemoState = () => {
  const [turns, setTurns] = useState<Turn[]>(INITIAL_TURNS);
  const [summary, setSummary] = useState<ContextMapBlock | null>(null);
  const [compacting, setCompacting] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
    },
    [],
  );

  const compactNow = () => {
    if (compacting || turns.length < 2) return;
    // 先让旧块闪烁一拍，再合并为摘要，给布局滑动留出观感时间
    setCompacting(true);
    timerRef.current = window.setTimeout(() => {
      const stale = turns.slice(0, -1);
      const compactedTokens = stale.reduce(
        (sum, turn) => sum + turn.user + turn.assistant + (turn.result?.tokens ?? 0),
        0,
      );
      setSummary({
        id: "summary",
        label: "早期对话摘要",
        kind: "summary",
        tokens: Math.max(2_400, Math.round(compactedTokens * 0.14)),
        detail: `压缩了 ${stale.length} 轮对话与工具结果`,
      });
      setTurns((prev) => prev.slice(-1));
      setCompacting(false);
    }, 1_200);
  };

  return {
    turns,
    summary,
    compacting,
    compactNow,
    addTurn: () => setTurns((prev) => [...prev, nextTurn()]),
  };
};

export default function ContextMapBasicDemo() {
  const demo = useDemoState();
  const blocks = [
    ...FIXED_BLOCKS,
    ...(demo.summary ? [demo.summary] : []),
    ...turnBlocks(demo.turns, demo.compacting),
  ];

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <div className="flex items-center gap-2">
        <button type="button" className={BTN} disabled={demo.compacting} onClick={demo.addTurn}>
          添加一轮对话
        </button>
        <button type="button" className={BTN} disabled={demo.compacting} onClick={demo.compactNow}>
          立即压缩
        </button>
      </div>
      <ContextMap blocks={blocks} limit={LIMIT} model="Opus 5.5" title="Context · 结账修复" />
    </div>
  );
}
