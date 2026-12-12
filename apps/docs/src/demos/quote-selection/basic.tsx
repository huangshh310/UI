"use client";

/**
 * 示例：QuoteSelection 的基本用法。
 * 在 assistant 消息上划词选中任意文本，选区末端浮出玻璃「引用」条；
 * 确认引用后生成 chip，点击 chip 跳回原文并高亮闪烁。
 */
import { QuoteChip, QuoteSelectionBar, locateQuote, useQuoteSelection } from "@matt-ui/ui";
import type { QuoteSelection } from "@matt-ui/ui";
import { useRef, useState } from "react";

const ASSISTANT_MESSAGE =
  "一个组件的交互行为只来自一个交互底座：@base-ui/react 覆盖常规浮层与键盘导航，缺口行为原语由精确锁版本的 @ui-sdk 提供。原生语义元素够用时两者都不用——这保证了键盘、焦点与 ARIA 状态机在跨框架共享内核中只有一份事实来源。";

export default function QuoteSelectionBasicDemo() {
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [quotes, setQuotes] = useState<QuoteSelection[]>([]);
  // containerRef 传入 hook：回调 ref 会把容器元素同步进来，无需再手动挂 ref
  const selection = useQuoteSelection({
    containerRef: transcriptRef,
    onQuote: (quote) => setQuotes((prev) => [...prev, quote]),
  });

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div
        className="rounded-2xl border border-solid border-border/80 bg-card px-4 py-3 text-sm leading-relaxed text-foreground shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10"
        {...selection.containerProps}
      >
        {ASSISTANT_MESSAGE}
      </div>

      {selection.bar && (
        <QuoteSelectionBar
          left={selection.bar.left}
          top={selection.bar.top}
          placement={selection.bar.placement}
          onQuote={selection.commit}
        />
      )}

      <div className="flex min-h-8 flex-wrap items-center gap-1.5">
        {quotes.length === 0 ? (
          <span className="text-xs text-muted-foreground">在上方消息上划词选中一段文本试试</span>
        ) : (
          quotes.map((quote, index) => (
            <QuoteChip
              key={`${index}-${quote.text.slice(0, 8)}`}
              quote={quote}
              onLocate={() => {
                if (transcriptRef.current) {
                  locateQuote({ container: transcriptRef.current, text: quote.text });
                }
              }}
              onRemove={() => setQuotes((prev) => prev.filter((_, i) => i !== index))}
            />
          ))
        )}
      </div>
    </div>
  );
}
