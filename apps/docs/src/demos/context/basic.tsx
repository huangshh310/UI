"use client";

/**
 * 示例：Context 嵌入对话输入栏底部，支持实时增量模拟与外部压缩回调。
 */
import { Context, type ContextData } from "@matt-ui/ui";
import { ArrowUp, Paperclip, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { COMPOSER_SEGMENTS } from "./data";

const ComposerFooter = ({
  data,
  onCompact,
}: {
  data: ContextData;
  onCompact: (current: ContextData) => void;
}) => (
  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-solid border-border/70 pt-2.5 dark:border-white/10">
    <div className="flex items-center gap-1.5">
      <span className="inline-flex h-7 items-center gap-1 rounded-full bg-secondary/75 px-2.5 text-[11.5px] font-medium text-foreground/85 dark:bg-white/[0.08]">
        <Sparkles aria-hidden="true" className="size-3 text-muted-foreground" />
        Atlas Sonnet
      </span>
      <span className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground">
        <Paperclip aria-hidden="true" className="size-3.5" />
      </span>
    </div>
    <div className="flex items-center gap-2">
      <Context size="sm" data={data} onCompact={onCompact} />
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-foreground text-background">
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </span>
    </div>
  </div>
);

const compactSegments = (current: ContextData) => {
  let saved = 0;
  const segments = current.segments.map((seg) => {
    if (seg.id !== "history" && seg.id !== "tools") return seg;
    const reduced = Math.round(seg.tokens * 0.4);
    saved += seg.tokens - reduced;
    return { ...seg, tokens: reduced };
  });
  return { segments, saved };
};

const appendHistoryTokens = (prev: typeof COMPOSER_SEGMENTS) =>
  prev.map((seg) =>
    seg.id === "history" ? { ...seg, tokens: Math.min(118_000, seg.tokens + 18_000) } : seg,
  );

export default function ContextBasicDemo() {
  const [segments, setSegments] = useState(COMPOSER_SEGMENTS);
  const [savedTokens, setSavedTokens] = useState<number>();
  const [notice, setNotice] = useState<string | null>(null);

  const data = useMemo<ContextData>(
    () => ({
      maxTokens: 200_000,
      modelName: "Atlas Sonnet",
      costLabel: "~$0.024",
      savedTokens,
      segments,
    }),
    [segments, savedTokens],
  );

  const appendTurn = () => {
    setSavedTokens(undefined);
    setSegments(appendHistoryTokens);
    setNotice("已模拟追加一轮长对话，点击环形胶囊可查看各分段占用");
  };

  const handleCompact = (current: ContextData) => {
    const result = compactSegments(current);
    setSegments(result.segments);
    setSavedTokens(result.saved);
    setNotice(`已由业务侧摘要旧对话与缓存，释放 ${(result.saved / 1000).toFixed(1)}K Token`);
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="rounded-[22px] border border-solid border-border/85 bg-card p-3.5 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.16)] dark:border-white/10">
        <div className="min-h-11 px-1 text-[14px] leading-relaxed text-muted-foreground/85">
          把刚才那份 Q4 复盘报告里的核心指标整理成 3 页汇报提纲…
        </div>
        <ComposerFooter data={data} onCompact={handleCompact} />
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
