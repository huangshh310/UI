"use client";

/**
 * 示例：Context 嵌入 C 端对话输入栏底部，支持实时增量模拟与一键压缩上下文。
 */
import { Context, type ContextSegment } from "@matt-ui/ui";
import { ArrowUp, Paperclip, Sparkles } from "lucide-react";
import { useState } from "react";

const BASE_SEGMENTS: ContextSegment[] = [
  { id: "system", label: "角色与偏好", tokens: 12000, tone: "primary" },
  { id: "history", label: "多轮对话历史", tokens: 56000, tone: "signal" },
  { id: "sources", label: "上传 PDF 与网页", tokens: 38000, tone: "success" },
  { id: "tools", label: "检索结果缓存", tokens: 18000, tone: "warning" },
];

const ComposerFooter = ({
  segments,
  onCompact,
}: {
  segments: ContextSegment[];
  onCompact: (saved: number) => void;
}) => (
  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-solid border-border/70 pt-2.5 dark:border-white/10">
    <div className="flex items-center gap-1.5">
      <span className="inline-flex h-7 items-center gap-1 rounded-full bg-secondary/75 px-2.5 text-[11.5px] font-medium text-foreground/85 dark:bg-white/[0.08]">
        <Sparkles aria-hidden="true" className="size-3 text-muted-foreground" />
        Claude Sonnet 4.5
      </span>
      <span className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground">
        <Paperclip aria-hidden="true" className="size-3.5" />
      </span>
    </div>
    <div className="flex items-center gap-2">
      <Context modelName="Sonnet 4.5" size="sm" segments={segments} onCompact={onCompact} />
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-foreground text-background">
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </span>
    </div>
  </div>
);

export default function ContextBasicDemo() {
  const [segments, setSegments] = useState(BASE_SEGMENTS);
  const [notice, setNotice] = useState<string | null>(null);

  const appendTurn = () => {
    setSegments((prev) =>
      prev.map((seg) =>
        seg.id === "history" ? { ...seg, tokens: Math.min(118000, seg.tokens + 18000) } : seg,
      ),
    );
    setNotice("已模拟追加一轮长对话，点击环形胶囊可查看各分段占用");
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="rounded-[22px] border border-solid border-border/85 bg-card p-3.5 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.16)] dark:border-white/10">
        <div className="min-h-11 px-1 text-[14px] leading-relaxed text-muted-foreground/85">
          把刚才那份 Q4 复盘报告里的核心指标整理成 3 页汇报提纲…
        </div>
        <ComposerFooter
          segments={segments}
          onCompact={(saved) =>
            setNotice(`已自动摘要旧对话与缓存，释放 ${(saved / 1000).toFixed(1)}K Token`)
          }
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="m-0 text-xs text-muted-foreground">
          {notice ?? "点击输入栏右下角环形胶囊展开分段预算明细与压缩按钮。"}
        </p>
        <button
          type="button"
          onClick={appendTurn}
          className="cursor-pointer rounded-full border border-solid border-border/85 bg-card px-2.5 py-1 text-[11.5px] font-medium text-foreground transition-colors hover:bg-secondary/70 dark:border-white/12"
        >
          +18K 模拟长对话
        </button>
      </div>
    </div>
  );
}
