"use client";

/**
 * 示例：QuoteSelection 嵌入 composer 的完整工作台流。
 * 两条 assistant 消息都可划词；确认引用后 chip 进入 composer 草稿区，
 * 点击 chip 跳回原文高亮，移除按钮单独剔除——模拟真实的「引用-追问」操作链。
 */
import { QuoteChip, QuoteSelectionBar, locateQuote, useQuoteSelection } from "@matt-ui/ui";
import type { QuoteSelection } from "@matt-ui/ui";
import { useRef, useState } from "react";

const MESSAGES = [
  {
    id: "m1",
    role: "assistant",
    text: "划词监听只在 mouseup 后读取一次选区：requestAnimationFrame 等浏览器定稿，避免 selectionchange 的高频抖动。锚点与焦点任一落在容器之外即视为无效选区。",
  },
  {
    id: "m2",
    role: "assistant",
    text: "点击引用 chip 跳回原文时，高亮不修改任何 DOM：CSS Custom Highlight API 在绘制层工作，原文的选择、排版与 React 树完全不受影响。",
  },
] as const;

/** composer 草稿区：引用 chip 排 + 输入框 + 发送条 */
const ComposerBox = ({
  quotes,
  draft,
  onDraft,
  onLocate,
  onRemove,
}: {
  quotes: QuoteSelection[];
  draft: string;
  onDraft: (next: string) => void;
  onLocate: (text: string) => void;
  onRemove: (index: number) => void;
}) => (
  <div className="rounded-2xl border border-solid border-border/85 bg-card p-2 shadow-[0_10px_28px_-18px_rgba(15,23,42,0.2)] focus-within:border-ring focus-within:ring-1 focus-within:ring-ring dark:border-white/12">
    {quotes.length > 0 && (
      <div className="flex flex-wrap items-center gap-1.5 px-1.5 pt-1 pb-2">
        {quotes.map((quote, index) => (
          <QuoteChip
            key={`${index}-${quote.text.slice(0, 8)}`}
            quote={quote}
            onLocate={() => onLocate(quote.text)}
            onRemove={() => onRemove(index)}
          />
        ))}
      </div>
    )}
    <textarea
      value={draft}
      onChange={(event) => onDraft(event.target.value)}
      rows={2}
      placeholder={quotes.length > 0 ? "针对引用追问…" : "先在上面的回复里划词引用一段…"}
      className="w-full resize-none border-none bg-transparent px-1.5 py-1 font-sans text-sm text-foreground outline-none placeholder:text-muted-foreground"
    />
    <div className="flex items-center justify-between px-1.5 pb-0.5">
      <span className="text-xs text-muted-foreground">
        {quotes.length > 0 ? `${quotes.length} 条引用` : "无引用"}
      </span>
      <button
        type="button"
        className="cursor-pointer rounded-full bg-signal px-3 py-1 font-sans text-xs font-medium text-signal-foreground transition-opacity hover:opacity-90"
      >
        发送
      </button>
    </div>
  </div>
);

export default function QuoteSelectionComposerDemo() {
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [quotes, setQuotes] = useState<QuoteSelection[]>([]);
  const [draft, setDraft] = useState("");
  const selection = useQuoteSelection({
    containerRef: transcriptRef,
    onQuote: (quote) => setQuotes((prev) => [...prev, quote]),
  });

  /** 跳回原文：在整条 transcript 文本流中折叠匹配引用 */
  const locate = (text: string) => {
    if (transcriptRef.current) locateQuote({ container: transcriptRef.current, text });
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-col gap-2.5" {...selection.containerProps}>
        {MESSAGES.map((message) => (
          <div
            key={message.id}
            className="rounded-2xl rounded-tl-md border border-solid border-border/80 bg-card px-4 py-3 text-sm leading-relaxed text-foreground dark:border-white/10"
          >
            {message.text}
          </div>
        ))}
      </div>

      {selection.bar && (
        <QuoteSelectionBar
          left={selection.bar.left}
          top={selection.bar.top}
          placement={selection.bar.placement}
          onQuote={selection.commit}
          labels={{ quote: "Add to Chat" }}
        />
      )}

      <ComposerBox
        quotes={quotes}
        draft={draft}
        onDraft={setDraft}
        onLocate={locate}
        onRemove={(index) => setQuotes((prev) => prev.filter((_, i) => i !== index))}
      />
    </div>
  );
}
