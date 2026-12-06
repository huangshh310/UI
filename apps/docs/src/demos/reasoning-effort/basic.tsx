"use client";

/**
 * 示例：ReasoningEffort 五种高质感触控形态切换（液态肩峰滑块、滑动分段胶囊、输入栏下拉、极简图标循环与思考预算卡）。
 */
import {
  ReasoningEffortPicker,
  type ReasoningEffortLevel,
  type ReasoningEffortVariant,
} from "@matt-ui/ui";
import { ArrowUp, Plus } from "lucide-react";
import { useState } from "react";

const TABS: { value: ReasoningEffortVariant; label: string; hint: string }[] = [
  { value: "stepped", label: "步进滑块", hint: "悬停或拖拽滑块，磨砂肩峰将从轨道顶部液态隆起" },
  { value: "segmented", label: "分段胶囊", hint: "精密实测滑动拇指，四档切换如机械拨片般顺滑" },
  { value: "popover", label: "输入栏", hint: "嵌入对话输入栏底部，展开查看耗时与 Token 预算" },
  { value: "icon", label: "图标循环", hint: "单钮循环切换四档推理深度，悬停浮现当前档位读数" },
  { value: "budget", label: "预算卡片", hint: "步进滑块与实时 Token 思考量、预计耗时联动呈现" },
];

const ComposerPreview = ({
  level,
  onChange,
}: {
  level: ReasoningEffortLevel;
  onChange: (v: ReasoningEffortLevel) => void;
}) => (
  <div className="flex w-full max-w-md flex-col gap-3 rounded-2xl border border-solid border-border/90 bg-card p-3.5 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.12)] dark:border-white/12 dark:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.68)]">
    <p className="m-0 min-h-8 text-sm text-muted-foreground/80">询问 AI 智能体，或拆解架构方案…</p>
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className="inline-flex size-8 items-center justify-center rounded-full border border-solid border-border/80 bg-background text-muted-foreground">
          <Plus aria-hidden="true" className="size-3.5" />
        </span>
        <ReasoningEffortPicker value={level} onValueChange={onChange} variant="popover" showMeta />
      </div>
      <span
        aria-hidden="true"
        className="inline-flex size-8 items-center justify-center rounded-full bg-foreground text-background"
      >
        <ArrowUp className="size-3.5" />
      </span>
    </div>
  </div>
);

export default function ReasoningEffortBasicDemo() {
  const [variant, setVariant] = useState<ReasoningEffortVariant>("stepped");
  const [level, setLevel] = useState<ReasoningEffortLevel>("medium");
  const activeTab = TABS.find((t) => t.value === variant) ?? TABS[0]!;

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6 py-2">
      <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-solid border-border/80 bg-muted/65 p-1 dark:border-white/10 dark:bg-white/[0.04]">
        {TABS.map((tab) => {
          const active = tab.value === variant;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              onClick={() => setVariant(tab.value)}
              className={`h-7 cursor-pointer rounded-full border-0 px-3 font-sans text-xs font-medium transition-colors ${
                active
                  ? "bg-card text-foreground shadow-xs dark:bg-white/14"
                  : "bg-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex min-h-[210px] w-full items-center justify-center">
        {variant === "popover" ? (
          <ComposerPreview level={level} onChange={setLevel} />
        ) : (
          <ReasoningEffortPicker
            value={level}
            onValueChange={setLevel}
            variant={variant}
            modelLabel="4.7"
          />
        )}
      </div>

      <p className="m-0 text-center font-sans text-xs text-muted-foreground">{activeTab.hint}</p>
    </div>
  );
}
