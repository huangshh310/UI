"use client";

/**
 * 示例：Suggestions 带置信度的智能推荐——候选按信号强度排列，
 * 采纳后网格折叠为一行回执并可撤销；交互编排参考 affectUI Smart Recommendation。
 */
import { Suggestions, type SuggestionItem } from "@matt-ui/ui";
import { Check, Undo2 } from "lucide-react";
import { useState } from "react";
import { RECOMMENDATIONS } from "./data";

const Receipt = ({ item, onUndo }: { item: SuggestionItem; onUndo: () => void }) => (
  <output className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-solid border-border bg-card/70 px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
    <span className="inline-flex items-center gap-2 font-sans text-xs text-foreground">
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white dark:bg-emerald-500">
        <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
      </span>
      <span>
        已采纳「{item.label}」
        <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">{item.badge}</span>
      </span>
    </span>
    <button
      type="button"
      onClick={onUndo}
      className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-solid border-transparent px-1.5 font-sans text-[11px] font-medium text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
    >
      <Undo2 aria-hidden="true" className="size-3" />
      <span>撤销</span>
    </button>
  </output>
);

export default function SuggestionSmartPickDemo() {
  const [accepted, setAccepted] = useState<SuggestionItem | null>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="m-0 font-sans text-[11px] text-muted-foreground">
          根据最近 12 次同步耗时与失败率给出的推荐，按信号强度排序。
        </p>
        <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
          confidence · 3 / 2 / 1
        </span>
      </div>
      <div
        className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
        style={{ gridTemplateRows: accepted ? "0fr" : "1fr" }}
      >
        <div className="overflow-hidden" inert={Boolean(accepted)}>
          <Suggestions
            variant="cards"
            surface="default"
            data={RECOMMENDATIONS}
            showCategoryFilter={false}
            onSelect={(_prompt, item) => setAccepted(item ?? null)}
          />
        </div>
      </div>
      {accepted && <Receipt item={accepted} onUndo={() => setAccepted(null)} />}
    </div>
  );
}
