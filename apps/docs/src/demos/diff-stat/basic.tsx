"use client";

/**
 * 示例：DiffStat 行内统计与悬浮 diff 预览。
 * 文件列表行尾放紧凑统计数字；悬停或键盘聚焦约 300ms 后弹出预览卡，
 * 指针可以移进浮层阅读并滚动完整 diff。
 */
import { DiffStatPreview } from "@matt-ui/ui";
import type { DiffHunk } from "@matt-ui/ui";
import { FileCode2 } from "lucide-react";

const HUNKS_BUTTON: DiffHunk[] = [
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

const HUNKS_TOKENS: DiffHunk[] = [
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

const FILES = [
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

export default function DiffStatBasicDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <p className="m-0 mb-1.5 px-1 text-xs font-medium text-muted-foreground">
        本次变更 · 3 个文件——悬停或聚焦行尾数字查看 diff 预览
      </p>
      {FILES.map((file) => (
        <div
          key={file.name}
          className="flex items-center gap-2.5 rounded-xl border border-solid border-transparent px-3 py-2 transition-colors hover:border-border/80 hover:bg-card dark:hover:border-white/10"
        >
          <FileCode2 className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-foreground">
            {file.name}
          </span>
          <DiffStatPreview
            added={file.added}
            removed={file.removed}
            hunks={file.hunks}
            fileName={file.name}
          />
        </div>
      ))}
    </div>
  );
}
