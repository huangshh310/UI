"use client";

/**
 * 示例：DiffStat 的零值规则、尺寸档位与 DiffPreviewCard 的行数预算。
 * 双零整体隐藏、单零只显一侧；预览卡超出预算的行折叠为一行省略摘要。
 */
import { DiffPreviewCard, DiffStat } from "@matt-ui/ui";
import type { DiffHunk } from "@matt-ui/ui";

/** 构造一个长 diff，演示行数预算截断 */
const LONG_HUNKS: DiffHunk[] = [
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

const ROWS: { label: string; added: number; removed: number; note: string }[] = [
  { label: "常规变更", added: 12, removed: 3, note: "两侧都显示" },
  { label: "纯新增", added: 28, removed: 0, note: "删除为零不显示" },
  { label: "纯删除", added: 0, removed: 7, note: "新增为零不显示" },
  { label: "无变更", added: 0, removed: 0, note: "整体隐藏（右侧留空）" },
  { label: "大数字", added: 1234, removed: 42, note: "千分位分组" },
];

export default function DiffStatStatesDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <div className="flex flex-col divide-y divide-solid divide-border/60 rounded-2xl border border-solid border-border/80 bg-card dark:divide-white/10 dark:border-white/10">
        {ROWS.map((row) => (
          <div key={row.label} className="flex items-center gap-3 px-4 py-2.5">
            <span className="w-16 shrink-0 text-xs font-medium text-foreground">{row.label}</span>
            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
              {row.note}
            </span>
            <DiffStat added={row.added} removed={row.removed} />
          </div>
        ))}
        <div className="flex items-center gap-3 px-4 py-2.5">
          <span className="w-16 shrink-0 text-xs font-medium text-foreground">md 档位</span>
          <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
            适配卡片头部等更醒目的位置
          </span>
          <DiffStat added={12} removed={3} size="md" />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="m-0 px-1 text-xs font-medium text-muted-foreground">
          独立预览卡 · maxLines=8（22 行折叠为省略摘要）
        </p>
        <div className="w-fit overflow-hidden rounded-xl border border-solid border-border/80 bg-popover shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] dark:border-white/10">
          <DiffPreviewCard hunks={LONG_HUNKS} fileName="src/runtime/pipeline.ts" maxLines={8} />
        </div>
      </div>
    </div>
  );
}
