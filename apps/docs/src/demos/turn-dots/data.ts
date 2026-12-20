import type { TurnDotsPhase } from "@matt-ui/ui";

export const TURN_DOTS_PHASES_DEMO: { id: TurnDotsPhase; zh: string; blurb: string }[] = [
  { id: "thinking", zh: "思考", blurb: "九点无序闪烁" },
  { id: "execute", zh: "执行", blurb: "外圈顺时针追逐" },
  { id: "read", zh: "阅读", blurb: "对角线波次扫掠" },
  { id: "search", zh: "检索", blurb: "左右来回扫描" },
  { id: "write", zh: "写入", blurb: "逐格顺序填充" },
  { id: "compacting", zh: "压缩", blurb: "向心收缩呼吸" },
];

export const TURN_DOTS_TRAIL_DEMO: { phase: TurnDotsPhase; text: string; time: string }[] = [
  { phase: "thinking", text: "分析重构请求的上下文", time: "2.1s" },
  { phase: "read", text: "读取 packages/ui/src/index.ts", time: "0.8s" },
  { phase: "search", text: "在 42 个文件中检索 TurnDots 引用", time: "1.4s" },
  { phase: "write", text: "编辑 turn-dots.variants.ts", time: "1.9s" },
  { phase: "execute", text: "pnpm vitest run turn-dots", time: "3.2s" },
  { phase: "compacting", text: "压缩早期对话历史", time: "1.1s" },
];

export const TURN_DOTS_SCRIPT_DEMO: { phase: TurnDotsPhase; action: string; ms: number }[] = [
  { phase: "thinking", action: "梳理问题与上下文", ms: 2600 },
  { phase: "read", action: "阅读 src/turn-dots.tsx", ms: 2000 },
  { phase: "search", action: "检索相关类型定义", ms: 1800 },
  { phase: "write", action: "写入修改后的实现", ms: 2400 },
  { phase: "execute", action: "运行测试套件", ms: 2200 },
  { phase: "compacting", action: "压缩对话上下文", ms: 1800 },
];

export const TURN_DOTS_PHASE_ORDER_DEMO: TurnDotsPhase[] = [
  "thinking",
  "read",
  "search",
  "write",
  "execute",
  "compacting",
];
