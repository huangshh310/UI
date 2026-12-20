/**
 * DiffStat 示例数据。正式组件不内置任何变更数据，这里的数据只服务于展示站示例。
 */
import type { DiffHunk } from "@matt-ui/ui";

export const HUNKS_BUTTON: DiffHunk[] = [
  {
    oldStart: 18,
    newStart: 18,
    lines: [
      { type: "context", text: "export const Button = ({" },
      { type: "remove", text: "  variant = 'default'," },
      { type: "add", text: "  variant = 'primary'," },
      { type: "add", text: "  loading = false," },
      { type: "context", text: "  size," },
      { type: "context", text: "  ...props" },
    ],
  },
  {
    oldStart: 41,
    newStart: 42,
    lines: [
      { type: "remove", text: "  return <button {...props} />;" },
      { type: "add", text: "  return <button aria-busy={loading} {...props} />;" },
    ],
  },
];

export const HUNKS_TOKENS: DiffHunk[] = [
  {
    oldStart: 44,
    newStart: 44,
    lines: [
      { type: "context", text: "  --ui-border: rgba(19, 20, 24, 0.065);" },
      { type: "remove", text: "  --ui-input: rgba(19, 20, 24, 0.32);" },
      { type: "add", text: "  --ui-input: rgba(19, 20, 24, 0.46);" },
      { type: "context", text: "  --ui-ring: #7a5ee4;" },
    ],
  },
];

export const DIFF_FILES = [
  {
    name: "packages/ui/src/components/button/button.tsx",
    added: 12,
    removed: 3,
    hunks: HUNKS_BUTTON,
  },
  { name: "packages/tokens/src/themes/light.css", added: 1, removed: 1, hunks: HUNKS_TOKENS },
  {
    name: "packages/ui/src/components/button/button.test.tsx",
    added: 28,
    removed: 0,
    hunks: HUNKS_BUTTON,
  },
];

/** 构造一个长 diff，演示行数预算截断 */
export const LONG_HUNKS: DiffHunk[] = [
  {
    oldStart: 1,
    newStart: 1,
    lines: Array.from({ length: 22 }, (_, index) =>
      index % 5 === 2
        ? { type: "remove" as const, text: `    stale_guard_${index}();` }
        : index % 5 === 3
          ? { type: "add" as const, text: `    fresh_guard_${index}();` }
          : { type: "context" as const, text: `    step_${index}(context);` },
    ),
  },
];

export const DIFF_STAT_ROWS: { label: string; added: number; removed: number; note: string }[] = [
  { label: "常规变更", added: 12, removed: 3, note: "两侧都显示" },
  { label: "纯新增", added: 28, removed: 0, note: "删除为零不显示" },
  { label: "纯删除", added: 0, removed: 7, note: "新增为零不显示" },
  { label: "无变更", added: 0, removed: 0, note: "整体隐藏（右侧留空）" },
  { label: "大数字", added: 1234, removed: 42, note: "千分位分组" },
];
