"use client";

/**
 * 示例：DiffStat 行内统计与悬浮 diff 预览。
 * 文件列表行尾放紧凑统计数字；悬停或键盘聚焦约 300ms 后弹出预览卡，
 * 指针可以移进浮层阅读并滚动完整 diff。
 */
import { DiffStatPreview } from "@matt-ui/ui";
import { FileCode2 } from "lucide-react";
import { DIFF_FILES } from "./data";

export default function DiffStatBasicDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <p className="m-0 mb-1.5 px-1 text-xs font-medium text-muted-foreground">
        本次变更 · 3 个文件——悬停或聚焦行尾数字查看 diff 预览
      </p>
      {DIFF_FILES.map((file) => (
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
