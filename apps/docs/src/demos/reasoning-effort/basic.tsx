"use client";

/**
 * 示例：ReasoningEffort 十一种触控与仪器化形态自由切换预览。
 */
import {
  ReasoningEffortPicker,
  type ReasoningEffortLevel,
  type ReasoningEffortVariant,
} from "@matt-ui/ui";
import { ArrowUp, Plus } from "lucide-react";
import { useState } from "react";

interface VariantTab {
  value: ReasoningEffortVariant;
  label: string;
  hint: string;
}

const FEATURED_TABS: VariantTab[] = [
  {
    value: "dial",
    label: "精密旋钮",
    hint: "60fps 阻尼弹簧光弧与阳极氧化金属旋钮，支持圆周拖拽与方向键",
  },
  {
    value: "spectrum",
    label: "共振频谱",
    hint: "24 段 60fps 谐波均衡器与浮动峰值帽，支持横向擦洗调档",
  },
  {
    value: "orbit",
    label: "星轨跃迁",
    hint: "60fps 持续公转拖尾卫星与同心引力星环，思考越深能级越外扩",
  },
  {
    value: "rack",
    label: "航空拨片",
    hint: "阳极氧化铝控制台与错峰弹簧倾翻拨片，宝石 LED 逐级点亮",
  },
  {
    value: "matrix",
    label: "点阵脉冲",
    hint: "20×5 黑曜石 OLED 流光点阵屏，扫掠波纹随档位横向展开",
  },
];

const CLASSIC_TABS: VariantTab[] = [
  { value: "stepped", label: "液态滑块", hint: "悬停或拖拽滑块，磨砂肩峰将从轨道顶部液态隆起" },
  { value: "segmented", label: "分段胶囊", hint: "精密实测滑动拇指，四档切换如机械拨片般顺滑" },
  { value: "popover", label: "输入栏", hint: "嵌入对话输入栏底部，展开查看耗时与 Token 预算" },
  { value: "icon", label: "图标循环", hint: "单钮循环切换四档推理深度，悬停浮现当前档位读数" },
  { value: "budget", label: "预算卡片", hint: "步进滑块与实时 Token 思考量、预计耗时联动呈现" },
  { value: "cards", label: "对比卡片", hint: "四档对比卡片完整展示适用场景、耗时与预算条" },
];

const ALL_TABS = [...FEATURED_TABS, ...CLASSIC_TABS];

const ComposerPreview = ({
  level,
  onChange,
}: {
  level: ReasoningEffortLevel;
  onChange: (v: ReasoningEffortLevel) => void;
}) => (
  <div className="flex w-full max-w-md flex-col gap-3 rounded-2xl border border-solid border-border/90 bg-card p-3.5 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.12)] dark:border-white/12 dark:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.68)]">
    <p className="m-0 min-h-8 text-sm text-muted-foreground">询问 AI 智能体，或拆解架构方案…</p>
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

const TabRow = ({
  label,
  tabs,
  variant,
  onPick,
}: {
  label: string;
  tabs: VariantTab[];
  variant: ReasoningEffortVariant;
  onPick: (next: ReasoningEffortVariant) => void;
}) => (
  <div className="flex flex-wrap items-center justify-center gap-1.5">
    <span className="px-1.5 font-mono text-[10.5px] font-medium text-muted-foreground">
      {label}
    </span>
    <div className="inline-flex flex-wrap items-center justify-center gap-0.5 rounded-full border border-solid border-border/80 bg-muted/65 p-1 dark:border-white/10 dark:bg-white/[0.04]">
      {tabs.map((tab) => {
        const active = tab.value === variant;
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={active}
            onClick={() => onPick(tab.value)}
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
  </div>
);

export default function ReasoningEffortBasicDemo() {
  const [variant, setVariant] = useState<ReasoningEffortVariant>("dial");
  const [level, setLevel] = useState<ReasoningEffortLevel>("high");
  const activeTab = ALL_TABS.find((t) => t.value === variant) ?? FEATURED_TABS[0]!;

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6 py-2">
      <div className="flex flex-col items-center gap-2">
        <TabRow label="仪器" tabs={FEATURED_TABS} variant={variant} onPick={setVariant} />
        <TabRow label="经典" tabs={CLASSIC_TABS} variant={variant} onPick={setVariant} />
      </div>

      <div className="flex min-h-[260px] w-full items-center justify-center">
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
