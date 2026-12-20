/**
 * ToolCallLine 示例数据：动词矩阵、自动播放脚本与自定义动词文案，由示例显式传入组件。
 */
import type { ToolCallLineLabels, ToolCallLineStatus, ToolCallVerb } from "@matt-ui/ui";

/** 动词矩阵的每行：动词键与示例宾语 */
export const VERBS: { verb: ToolCallVerb; object: string }[] = [
  { verb: "run", object: "pnpm test" },
  { verb: "search", object: "cursor pagination" },
  { verb: "read", object: "src/pager.ts" },
  { verb: "write", object: "src/migrate.ts" },
  { verb: "edit", object: "src/list.tsx" },
  { verb: "think", object: "梳理分页边界条件" },
  { verb: "other", object: "browser_navigate" },
];

/** 脚本中的一步：到达时刻（毫秒）、动词、宾语、驻留时长与最终状态 */
export interface ScriptStep {
  at: number;
  verb: ToolCallVerb;
  object: string;
  holdMs: number;
  outcome: "done" | "error";
}

export const SCRIPT: ScriptStep[] = [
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

/** 自定义动词文案示例：日文时态表，经 labels.verb 覆盖内置中英文案 */
const JA_TENSES: Record<ToolCallVerb, [string, string, string]> = {
  run: ["実行中", "実行済み", "実行失敗"],
  search: ["検索中", "検索済み", "検索失敗"],
  read: ["読み込み中", "読み込み済み", "読み込み失敗"],
  write: ["書き込み中", "書き込み済み", "書き込み失敗"],
  edit: ["編集中", "編集済み", "編集失敗"],
  think: ["思考中", "思考済み", "思考失敗"],
  other: ["使用中", "使用済み", "使用失敗"],
};

const STATUS_INDEX: Record<ToolCallLineStatus, 0 | 1 | 2> = { running: 0, done: 1, error: 2 };

export const JA_VERB_LABELS: ToolCallLineLabels = {
  verb: (verb, status) => JA_TENSES[verb][STATUS_INDEX[status]],
};
