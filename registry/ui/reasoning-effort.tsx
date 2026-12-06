// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * ReasoningEffort：精密触感推理深度选择器。
 * 支持液态肩峰步进滑块（stepped）、滑动胶囊分段器（segmented）、输入栏下拉（popover）、
 * 极简图标循环钮（icon）、思考预算遥测卡（budget）与四档对比卡片（cards）六种形态。
 */

import { cn } from "@/lib/utils";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
import { Check, ChevronDown } from "lucide-react";
import { type ComponentProps, type PointerEvent, useEffect, useId, useRef, useState } from "react";

export const REASONING_EFFORT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const DEFAULT_REASONING_OPTIONS: ReasoningEffortOption[] = [
  {
    value: "low",
    label: "快速",
    description: "日常问答与快速润色",
    latency: "~1s",
    tokenBudget: "2K",
    bars: 1,
  },
  {
    value: "medium",
    label: "均衡",
    description: "兼顾思考质量与响应速度",
    latency: "~4s",
    tokenBudget: "8K",
    badge: "默认",
    bars: 2,
  },
  {
    value: "high",
    label: "深度",
    description: "复杂代码、数学与逻辑",
    latency: "~12s",
    tokenBudget: "24K",
    bars: 3,
  },
  {
    value: "max",
    label: "极致",
    description: "长程架构推演与全面反思",
    latency: "~30s",
    tokenBudget: "64K",
    bars: 4,
  },
];

export const reasoningEffortItemVariants = cva(
  "flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-solid p-3.5 text-left font-sans transition-[background-color,border-color,color,box-shadow,transform] duration-(--ui-duration-fast) active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45",
  {
    variants: {
      active: {
        true: "border-foreground/30 bg-card text-foreground ring-1 ring-foreground/10 shadow-[0_8px_22px_-14px_rgba(15,23,42,0.2)] dark:border-white/25 dark:ring-white/12 dark:shadow-[0_10px_26px_-14px_rgba(0,0,0,0.7)]",
        false:
          "border-border/75 bg-card/65 text-muted-foreground hover:border-foreground/20 hover:bg-card hover:text-foreground dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:border-white/18",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);
/** 推理思考深度档位 */
export type ReasoningEffortLevel = "low" | "medium" | "high" | "max";

/** 展示变体 */
export type ReasoningEffortVariant =
  "stepped" | "segmented" | "popover" | "icon" | "budget" | "cards";

export interface ReasoningEffortOption {
  value: ReasoningEffortLevel;
  label: string;
  description: string;
  latency: string;
  /** 可选思考预算 Token 估值（如 "2K" / "8K" / "24K" / "64K"） */
  tokenBudget?: string;
  /** 可选推荐或场景徽标（如 "默认"） */
  badge?: string;
  bars: 1 | 2 | 3 | 4;
}

export interface ReasoningEffortProps extends Omit<
  ComponentProps<"fieldset">,
  "children" | "onChange"
> {
  /** 受控当前推理深度 */
  value?: ReasoningEffortLevel;
  /** 非受控初始推理深度，默认 "medium" */
  defaultValue?: ReasoningEffortLevel;
  /** 展示变体，默认 "segmented" */
  variant?: ReasoningEffortVariant;
  /** stepped 形态肩峰浮层内展示的模型版本号前缀，默认 "4.7" */
  modelLabel?: string;
  /** budget 形态卡片左上角标题，默认 "思考预算" */
  budgetLabel?: string;
  /** 是否在紧凑变体中附带预计耗时提示 */
  showMeta?: boolean;
  /** 禁用切换 */
  disabled?: boolean;
  /** 自定义档位文案覆盖 */
  options?: ReasoningEffortOption[];
  /** 档位变更回调 */
  onValueChange?: (value: ReasoningEffortLevel) => void;
}
const BAR_HEIGHTS = ["h-1.5", "h-2", "h-2.5", "h-3"] as const;

const ReasoningSignalBars = ({ bars, active }: { bars: number; active: boolean }) => (
  <span aria-hidden="true" className="inline-flex h-3 items-end gap-[2px]">
    {BAR_HEIGHTS.map((height, idx) => {
      const lit = idx < bars;
      return (
        <span
          key={height}
          className={cn(
            "w-[2.5px] rounded-full transition-colors",
            height,
            lit
              ? active
                ? "bg-foreground"
                : "bg-muted-foreground/75"
              : "bg-foreground/15 dark:bg-white/14",
          )}
        />
      );
    })}
  </span>
);

const PopoverOptionRow = ({
  opt,
  active,
  onPick,
}: {
  opt: ReasoningEffortOption;
  active: boolean;
  onPick: () => void;
}) => (
  <button
    type="button"
    aria-label={`${opt.label} ${opt.latency}${opt.tokenBudget ? ` ${opt.tokenBudget}` : ""}`}
    aria-pressed={active}
    onClick={onPick}
    className={cn(
      "flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border-0 px-2.5 py-2 text-left font-sans transition-colors",
      active
        ? "bg-secondary/90 text-foreground"
        : "bg-transparent text-foreground hover:bg-secondary/55",
      REASONING_EFFORT_FOCUS_RING,
    )}
  >
    <span className="flex min-w-0 items-start gap-2.5">
      <span className="mt-0.5 shrink-0">
        <ReasoningSignalBars bars={opt.bars} active={active} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <span>{opt.label}</span>
          {opt.badge && (
            <span className="rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground ring-1 ring-inset ring-border/80 dark:bg-white/8 dark:ring-white/10">
              {opt.badge}
            </span>
          )}
        </span>
        <span className="text-[11px] leading-snug text-muted-foreground">{opt.description}</span>
      </span>
    </span>
    <span className="flex shrink-0 items-center gap-2 pt-0.5">
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {opt.latency}
        {opt.tokenBudget ? ` · ${opt.tokenBudget}` : ""}
      </span>
      <span aria-hidden="true" className="inline-flex size-3.5 items-center justify-center">
        {active && <Check className="size-3.5 text-foreground" />}
      </span>
    </span>
  </button>
);

const PopoverTriggerButton = ({
  activeOpt,
  showMeta,
  disabled,
  className,
  ...props
}: ComponentProps<"button"> & {
  activeOpt: ReasoningEffortOption;
  showMeta: boolean;
}) => (
  <button
    type="button"
    disabled={disabled}
    aria-label={`推理深度：${activeOpt.label}`}
    className={cn(
      "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-solid border-border/90 bg-card px-3 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/65 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/12 dark:hover:bg-white/[0.06]",
      REASONING_EFFORT_FOCUS_RING,
      className,
    )}
    {...props}
  >
    <ReasoningSignalBars bars={activeOpt.bars} active />
    <span>{activeOpt.label}</span>
    {showMeta && (
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {activeOpt.latency}
      </span>
    )}
    <ChevronDown aria-hidden="true" className="size-3 text-muted-foreground" />
  </button>
);

interface ReasoningPopoverProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  showMeta: boolean;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const ReasoningEffortPopover = (p: ReasoningPopoverProps) => {
  const [open, setOpen] = useState(false);
  const activeOpt = p.options.find((item) => item.value === p.current) ?? p.options[0]!;

  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger
        render={
          <PopoverTriggerButton activeOpt={activeOpt} showMeta={p.showMeta} disabled={p.disabled} />
        }
      />
      <BasePopover.Portal>
        <BasePopover.Positioner
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="z-(--ui-z-popover)"
        >
          <BasePopover.Popup
            data-slot="reasoning-effort-popover"
            className="w-72 overflow-hidden rounded-xl border border-solid border-border/90 bg-popover/98 p-1.5 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(15,23,42,0.24)] backdrop-blur-xl outline-none dark:border-white/12 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.82)]"
          >
            <div className="flex items-center justify-between px-2.5 pt-1 pb-1.5">
              <span className="text-[11px] font-medium text-muted-foreground">推理深度预算</span>
              <span className="font-mono text-[10px] text-muted-foreground">速度 ↔ 深度</span>
            </div>
            <div className="flex flex-col gap-0.5">
              {p.options.map((opt) => (
                <PopoverOptionRow
                  key={opt.value}
                  opt={opt}
                  active={opt.value === p.current}
                  onPick={() => {
                    p.onSelect(opt.value);
                    setOpen(false);
                  }}
                />
              ))}
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
};
interface SegmentedProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  showMeta: boolean;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const SegmentedButton = ({
  opt,
  active,
  showMeta,
  disabled,
  buttonRef,
  onSelect,
}: {
  opt: ReasoningEffortOption;
  active: boolean;
  showMeta: boolean;
  disabled: boolean;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onSelect: () => void;
}) => (
  <button
    ref={buttonRef}
    type="button"
    aria-pressed={active}
    disabled={disabled}
    onClick={onSelect}
    className={cn(
      `relative z-10 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-3 font-sans text-xs font-medium transition-colors duration-(--ui-duration-normal) disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    )}
  >
    <ReasoningSignalBars bars={opt.bars} active={active} />
    <span>{opt.label}</span>
    {showMeta && (
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
        {opt.latency}
      </span>
    )}
  </button>
);

const ReasoningEffortSegmented = (p: SegmentedProps) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );

  useEffect(() => {
    const el = refs.current[activeIdx];
    if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  }, [activeIdx]);

  return (
    <div className="relative inline-flex items-center rounded-full border border-solid border-border/90 bg-muted/75 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.05]">
      {pill.ready && (
        <span
          aria-hidden="true"
          style={{ width: pill.width, transform: `translateX(${pill.left - 4}px)` }}
          className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-full border border-solid border-black/[0.06] bg-card shadow-[0_1px_3px_rgba(15,23,42,0.12)] transition-[transform,width] duration-(--ui-duration-normal) ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/14 dark:bg-white/[0.12] dark:shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
        />
      )}
      {p.options.map((opt, idx) => (
        <SegmentedButton
          key={opt.value}
          opt={opt}
          active={opt.value === p.current}
          showMeta={p.showMeta}
          disabled={p.disabled}
          buttonRef={(node) => {
            refs.current[idx] = node;
          }}
          onSelect={() => p.onSelect(opt.value)}
        />
      ))}
    </div>
  );
};

const IconFloatingTip = ({ opt, open }: { opt: ReasoningEffortOption; open: boolean }) => (
  <div
    role="tooltip"
    aria-hidden={!open}
    className={cn(
      "pointer-events-none absolute bottom-full mb-2 rounded-full border border-solid border-border/90 bg-popover px-2.5 py-1 font-sans text-[11px] font-medium whitespace-nowrap text-popover-foreground shadow-md transition-[opacity,transform] duration-(--ui-duration-fast) dark:border-white/12",
      open ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
    )}
  >
    {opt.label}
    {opt.tokenBudget ? ` · ${opt.tokenBudget}` : ""}
  </div>
);

const ReasoningEffortIcon = ({
  current,
  options,
  disabled,
  onSelect,
}: {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const [tipOpen, setTipOpen] = useState(false);
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );
  const opt = options[idx] ?? options[0]!;

  return (
    <div className="relative inline-flex items-center justify-center">
      <IconFloatingTip opt={opt} open={tipOpen} />
      <button
        type="button"
        disabled={disabled}
        aria-label={`推理深度：${opt.label}，点击切换下一档`}
        onClick={() => {
          const next = options[(idx + 1) % options.length];
          if (next) onSelect(next.value);
          setTipOpen(true);
        }}
        onMouseEnter={() => setTipOpen(true)}
        onMouseLeave={() => setTipOpen(false)}
        onFocus={() => setTipOpen(true)}
        onBlur={() => setTipOpen(false)}
        className={cn(
          `inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-solid border-border/90 bg-card text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition-[background-color,border-color,transform] duration-(--ui-duration-fast) hover:border-foreground/25 hover:bg-secondary/60 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/12 dark:hover:bg-white/[0.08] ${REASONING_EFFORT_FOCUS_RING}`,
        )}
      >
        <ReasoningSignalBars bars={opt.bars} active />
      </button>
    </div>
  );
};

const BUDGET_TICKS = [4, 5.5, 7, 8.5] as const;

const BudgetTicks = ({
  options,
  activeIdx,
}: {
  options: ReasoningEffortOption[];
  activeIdx: number;
}) => (
  <>
    {options.map((opt, idx) => {
      const stopRatio = options.length <= 1 ? 0 : idx / (options.length - 1);
      const h = BUDGET_TICKS[idx] ?? 6;
      return (
        <span
          key={opt.value}
          aria-hidden="true"
          style={{ left: `calc((100% - 20px) * ${stopRatio} + 10px)`, height: h }}
          className={cn(
            "pointer-events-none absolute top-1/2 z-10 w-[1.5px] -translate-x-1/2 -translate-y-1/2 rounded-full",
            idx === activeIdx
              ? "bg-black/45"
              : idx < activeIdx
                ? "bg-white/50"
                : "bg-black/20 dark:bg-white/25",
          )}
        />
      );
    })}
  </>
);

const BudgetTrack = ({
  options,
  activeIdx,
  activeLabel,
  disabled,
  onSelect,
}: {
  options: ReasoningEffortOption[];
  activeIdx: number;
  activeLabel: string;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const ratio = options.length <= 1 ? 0 : activeIdx / (options.length - 1);

  return (
    <div className="relative h-5 w-full rounded-full bg-foreground/[0.08] shadow-[inset_0_1px_1px_rgba(15,23,42,0.06)] focus-within:ring-2 focus-within:ring-[#006aff]/70 dark:bg-white/[0.1]">
      <span
        aria-hidden="true"
        style={{ width: `calc((100% - 20px) * ${ratio} + 20px)` }}
        className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#006aff] to-[#0059d4] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)] transition-[width] duration-(--ui-duration-normal) ease-out"
      />
      <BudgetTicks options={options} activeIdx={activeIdx} />
      <span
        aria-hidden="true"
        style={{ left: `calc((100% - 20px) * ${ratio} + 2px)` }}
        className="pointer-events-none absolute top-0.5 size-4 rounded-full bg-gradient-to-b from-white to-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-[left] duration-(--ui-duration-normal) ease-out"
      />
      <input
        type="range"
        aria-label="思考预算深度"
        aria-valuetext={activeLabel}
        min={0}
        max={Math.max(0, options.length - 1)}
        step={1}
        value={activeIdx}
        disabled={disabled}
        onChange={(e) => {
          const next = options[Number(e.target.value)]?.value;
          if (next) onSelect(next);
        }}
        className="absolute inset-0 z-20 m-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
      />
    </div>
  );
};

const ReasoningEffortBudget = ({
  current,
  options,
  budgetLabel,
  disabled,
  onSelect,
}: {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  budgetLabel: string;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );
  const opt = options[activeIdx] ?? options[0]!;

  return (
    <div className="flex w-full max-w-[320px] flex-col gap-3.5 rounded-2xl border border-solid border-border/90 bg-card p-4 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.14)] dark:border-white/12 dark:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.72)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{budgetLabel}</span>
        <span className="rounded-md bg-secondary/85 px-2 py-0.5 text-xs font-medium text-foreground dark:bg-white/10">
          {opt.label}
        </span>
      </div>
      <BudgetTrack
        options={options}
        activeIdx={activeIdx}
        activeLabel={opt.label}
        disabled={disabled}
        onSelect={onSelect}
      />
      <div className="flex flex-col gap-1.5 border-t border-solid border-border/75 pt-3 text-xs dark:border-white/10">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">预计思考量</span>
          <span className="font-mono font-medium text-foreground tabular-nums">
            {opt.tokenBudget ?? "—"} tokens
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">预计等待</span>
          <span className="font-mono font-medium text-foreground tabular-nums">{opt.latency}</span>
        </div>
      </div>
    </div>
  );
};
const STEPPED_W = 248;
const STEPPED_BUMP_H = 22;
const STEPPED_TRACK_H = 34;
const STEPPED_H = STEPPED_BUMP_H + STEPPED_TRACK_H;
const STEPPED_R = STEPPED_TRACK_H / 2;
const STEPPED_PAD = 2.5;
const THUMB_REST_W = STEPPED_TRACK_H - STEPPED_PAD * 2;
const THUMB_DRAG_W = THUMB_REST_W + 7;
const TICK_HEIGHTS = [5, 6.8, 8.6, 10.4] as const;

const f = (n: number) => n.toFixed(2);

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

const stopCenterX = (index: number, count: number) => {
  const span = STEPPED_W - STEPPED_R * 2;
  const t = count <= 1 ? 0 : index / (count - 1);
  return STEPPED_R + span * t;
};

interface ShellGeometry {
  path: string;
  labelX: number;
  bumpTop: number;
}

const buildFlatPillPath = () => {
  const r = STEPPED_R;
  const yTop = STEPPED_BUMP_H;
  const yBot = STEPPED_H;
  return (
    `M ${f(r)} ${f(yTop)} L ${f(STEPPED_W - r)} ${f(yTop)} ` +
    `A ${f(r)} ${f(r)} 0 0 1 ${f(STEPPED_W - r)} ${f(yBot)} ` +
    `L ${f(r)} ${f(yBot)} A ${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(yTop)} Z`
  );
};

const computeFootPoint = (edgeX: number, capCx: number, cy: number, phi: number, sign: -1 | 1) => {
  if (phi <= 0.001) return { x: edgeX, y: STEPPED_BUMP_H, onCap: false };
  return {
    x: capCx + sign * STEPPED_R * Math.sin(phi),
    y: cy - STEPPED_R * Math.cos(phi),
    onCap: true,
  };
};

const buildSteppedShell = (thumbCenter: number, open: number, plateauW: number): ShellGeometry => {
  if (open <= 0.002) {
    return { path: buildFlatPillPath(), labelX: thumbCenter, bumpTop: STEPPED_BUMP_H };
  }

  const r = STEPPED_R;
  const cxR = STEPPED_W - r;
  const cy = STEPPED_BUMP_H + r;
  const yPeak = STEPPED_BUMP_H - STEPPED_BUMP_H * open + 0.5;
  const halfP = Math.max(22, plateauW / 2);
  const shoulder = 13 + 7 * open;
  const center = Math.min(STEPPED_W - halfP - 8, Math.max(halfP + 8, thumbCenter));

  const phiL = 0.56 * smoothstep(r + 14, r - 14, center - halfP - shoulder);
  const phiR = 0.56 * smoothstep(cxR - 14, cxR + 14, center + halfP + shoulder);
  const fL = computeFootPoint(Math.max(r, center - halfP - shoulder), r, cy, phiL, -1);
  const fR = computeFootPoint(Math.min(cxR, center + halfP + shoulder), cxR, cy, phiR, 1);

  const pLx = center - halfP;
  const pRx = center + halfP;
  const sL = Math.max(8, pLx - fL.x);
  const sR = Math.max(8, fR.x - pRx);

  const start = fL.onCap
    ? `M ${f(fL.x)} ${f(fL.y)}`
    : `M ${f(r)} ${f(STEPPED_BUMP_H)} L ${f(fL.x)} ${f(STEPPED_BUMP_H)}`;
  const endR = fR.onCap
    ? `A ${f(r)} ${f(r)} 0 0 1 ${f(cxR)} ${f(STEPPED_H)}`
    : `L ${f(cxR)} ${f(STEPPED_BUMP_H)} A ${f(r)} ${f(r)} 0 0 1 ${f(cxR)} ${f(STEPPED_H)}`;
  const endL = fL.onCap
    ? `A ${f(r)} ${f(r)} 0 0 1 ${f(fL.x)} ${f(fL.y)}`
    : `A ${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(STEPPED_BUMP_H)}`;

  const path =
    `${start} ` +
    `C ${f(fL.x + sL * 0.52)} ${f(fL.y)}, ${f(pLx - sL * 0.42)} ${f(yPeak)}, ${f(pLx)} ${f(yPeak)} ` +
    `L ${f(pRx)} ${f(yPeak)} ` +
    `C ${f(pRx + sR * 0.42)} ${f(yPeak)}, ${f(fR.x - sR * 0.52)} ${f(fR.y)}, ${f(fR.x)} ${f(fR.y)} ` +
    `${endR} L ${f(r)} ${f(STEPPED_H)} ${endL} Z`;

  return { path, labelX: center, bumpTop: yPeak };
};

const posFromClientX = (rect: DOMRect, clientX: number, count: number) => {
  const rel = ((clientX - rect.left) / Math.max(1, rect.width)) * STEPPED_W;
  const span = STEPPED_W - STEPPED_R * 2;
  const ratio = Math.min(1, Math.max(0, (rel - STEPPED_R) / span));
  return ratio * Math.max(1, count - 1);
};

interface SteppedAnim {
  pos: number;
  open: number;
  reveal: number;
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

const useSteppedMotion = (targetIdx: number, dragging: boolean, engaged: boolean) => {
  const [anim, setAnim] = useState<SteppedAnim>({ pos: targetIdx, open: 0, reveal: 0 });
  const stateRef = useRef<SteppedAnim>({ pos: targetIdx, open: 0, reveal: 0 });

  useEffect(() => {
    if (dragging) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const targetOpen = engaged ? 1 : 0;
    const start = { ...stateRef.current };
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = reduced ? 999 : now - t0;
      const pT = Math.min(1, dt / 220);
      const oT = Math.min(1, dt / 210);
      const rT = engaged ? Math.min(1, Math.max(0, (dt - 55) / 135)) : Math.min(1, dt / 95);
      const next: SteppedAnim = {
        pos: start.pos + (targetIdx - start.pos) * easeOutCubic(pT),
        open: start.open + (targetOpen - start.open) * easeOutCubic(oT),
        reveal: start.reveal + (targetOpen - start.reveal) * easeOutCubic(rT),
      };
      stateRef.current = next;
      setAnim(next);
      if (pT < 1 || oT < 1 || rT < 1) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [targetIdx, dragging, engaged]);

  const setDragPos = (nextPos: number) => {
    const next = { pos: nextPos, open: 1, reveal: 1 };
    stateRef.current = next;
    setAnim(next);
  };

  return { anim, setDragPos };
};
const ShellSvg = ({ path, gradId }: { path: string; gradId: string }) => (
  <svg
    aria-hidden="true"
    viewBox={`0 0 ${STEPPED_W} ${STEPPED_H}`}
    className="pointer-events-none absolute inset-0 size-full overflow-visible"
  >
    <defs>
      <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
        <stop
          offset="0%"
          className="[stop-color:rgba(226,228,233,0.75)] dark:[stop-color:rgba(255,255,255,0.09)]"
        />
        <stop
          offset="100%"
          className="[stop-color:rgba(232,234,238,0.5)] dark:[stop-color:rgba(255,255,255,0.13)]"
        />
      </linearGradient>
    </defs>
    <path
      d={path}
      fill={`url(#${gradId})`}
      strokeWidth={0.75}
      vectorEffect="non-scaling-stroke"
      className="stroke-black/[0.09] dark:stroke-white/[0.11]"
    />
  </svg>
);

const tickToneClass = (onThumb: boolean, isActive: boolean, insideFill: boolean) => {
  if (onThumb) return "bg-black/45";
  if (isActive) return "bg-[#70b0ff]";
  return insideFill ? "bg-white/45" : "bg-black/20 dark:bg-white/25";
};

const DetentTicks = ({
  count,
  activeIdx,
  thumbLeft,
  thumbRight,
}: {
  count: number;
  activeIdx: number;
  thumbLeft: number;
  thumbRight: number;
}) => (
  <>
    {Array.from({ length: count }).map((_, idx) => {
      const cx = stopCenterX(idx, count);
      const onThumb = cx >= thumbLeft + 3 && cx <= thumbRight - 3;
      const height = TICK_HEIGHTS[idx] ?? 8;
      return (
        <span
          key={`${idx}-${height}`}
          aria-hidden="true"
          style={{ left: cx - 0.75, top: STEPPED_BUMP_H + (STEPPED_TRACK_H - height) / 2, height }}
          className={cn(
            "pointer-events-none absolute z-20 w-[1.5px] rounded-full transition-colors duration-(--ui-duration-fast)",
            tickToneClass(onThumb, idx === activeIdx, cx < thumbRight),
          )}
        />
      );
    })}
  </>
);

interface SteppedVisualProps {
  gradId: string;
  modelLabel: string;
  levelLabel: string;
  count: number;
  activeIdx: number;
  anim: SteppedAnim;
  dragging: boolean;
}

const ShoulderLabel = ({
  x,
  reveal,
  modelLabel,
  levelLabel,
}: {
  x: number;
  reveal: number;
  modelLabel: string;
  levelLabel: string;
}) => (
  <div
    aria-hidden="true"
    style={{
      left: x,
      top: 3,
      opacity: reveal,
      filter: `blur(${((1 - reveal) * 2.5).toFixed(2)}px)`,
      transform: `translate(-50%, ${((1 - reveal) * 3).toFixed(2)}px)`,
    }}
    className="pointer-events-none absolute z-30 flex items-center gap-1 font-sans text-[11px] leading-[14px] font-medium tracking-[-0.01em] whitespace-nowrap"
  >
    <span className="text-foreground">{modelLabel}</span>
    <span className="text-muted-foreground">{levelLabel}</span>
  </div>
);

const SteppedVisuals = (p: SteppedVisualProps) => {
  const thumbW = THUMB_REST_W + (THUMB_DRAG_W - THUMB_REST_W) * (p.dragging ? p.anim.open : 0);
  const thumbCenter = stopCenterX(p.anim.pos, p.count);
  const thumbLeft = Math.min(
    STEPPED_W - STEPPED_PAD - thumbW,
    Math.max(STEPPED_PAD, thumbCenter - thumbW / 2),
  );
  const thumbRight = thumbLeft + thumbW;
  const fillW = Math.min(STEPPED_W, thumbRight + STEPPED_PAD);
  const plateauW = Math.max(66, (p.modelLabel.length + p.levelLabel.length) * 9 + 24);
  const shell = buildSteppedShell(thumbLeft + thumbW / 2, p.anim.open, plateauW);

  return (
    <>
      <ShellSvg path={shell.path} gradId={p.gradId} />
      <ShoulderLabel
        x={shell.labelX}
        reveal={p.anim.reveal}
        modelLabel={p.modelLabel}
        levelLabel={p.levelLabel}
      />
      <div
        aria-hidden="true"
        style={{ top: STEPPED_BUMP_H, width: fillW, height: STEPPED_TRACK_H }}
        className="pointer-events-none absolute left-0 z-10 rounded-full bg-gradient-to-r from-[#006aff] to-[#0059d4] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)]"
      />
      <div
        aria-hidden="true"
        style={{
          top: STEPPED_BUMP_H + STEPPED_PAD,
          left: thumbLeft,
          width: thumbW,
          height: THUMB_REST_W,
        }}
        className="pointer-events-none absolute z-10 rounded-full bg-gradient-to-b from-white to-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.14),0_0_0_0.5px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.34)]"
      />
      <DetentTicks
        count={p.count}
        activeIdx={p.activeIdx}
        thumbLeft={thumbLeft}
        thumbRight={thumbRight}
      />
      <span
        aria-hidden="true"
        style={{ top: STEPPED_BUMP_H, height: STEPPED_TRACK_H }}
        className="pointer-events-none absolute inset-x-0 z-30 rounded-full transition-shadow duration-(--ui-duration-fast) group-has-[:focus-visible]/stepped:ring-2 group-has-[:focus-visible]/stepped:ring-ring group-has-[:focus-visible]/stepped:ring-offset-2"
      />
    </>
  );
};

interface ReasoningSteppedProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  modelLabel: string;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const useSteppedInput = (p: ReasoningSteppedProps) => {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const { anim, setDragPos } = useSteppedMotion(
    activeIdx,
    dragging,
    dragging || hovered || focused,
  );

  const updatePointer = (e: PointerEvent<HTMLDivElement>) => {
    const pos = posFromClientX(
      e.currentTarget.getBoundingClientRect(),
      e.clientX,
      p.options.length,
    );
    setDragPos(pos);
    const snapped = p.options[Math.round(pos)]?.value;
    if (snapped && snapped !== p.current) p.onSelect(snapped);
  };

  return {
    dragging,
    activeIdx,
    anim,
    setFocused,
    handlers: {
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
        if (p.disabled) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setDragging(true);
        updatePointer(e);
      },
      onPointerMove: (e: PointerEvent<HTMLDivElement>) => dragging && updatePointer(e),
      onPointerUp: () => setDragging(false),
      onPointerCancel: () => setDragging(false),
    },
  };
};

const ReasoningEffortStepped = (p: ReasoningSteppedProps) => {
  const gradId = useId();
  const s = useSteppedInput(p);
  const activeOpt = p.options[Math.round(s.anim.pos)] ?? p.options[s.activeIdx] ?? p.options[0]!;

  return (
    <div
      style={{ width: STEPPED_W, height: STEPPED_H }}
      {...s.handlers}
      className={cn(
        "group/stepped relative touch-none select-none",
        p.disabled
          ? "cursor-not-allowed opacity-50"
          : s.dragging
            ? "cursor-grabbing"
            : "cursor-grab",
      )}
    >
      <SteppedVisuals
        gradId={gradId}
        modelLabel={p.modelLabel}
        levelLabel={activeOpt.label}
        count={p.options.length}
        activeIdx={s.activeIdx}
        anim={s.anim}
        dragging={s.dragging}
      />
      <input
        type="range"
        aria-label="推理深度"
        aria-valuetext={`${p.modelLabel} ${activeOpt.label}`}
        min={0}
        max={Math.max(0, p.options.length - 1)}
        step={1}
        value={s.activeIdx}
        disabled={p.disabled}
        onFocus={() => s.setFocused(true)}
        onBlur={() => s.setFocused(false)}
        onChange={(e) => {
          const next = p.options[Number(e.target.value)]?.value;
          if (next) p.onSelect(next);
        }}
        style={{ top: STEPPED_BUMP_H, height: STEPPED_TRACK_H }}
        className="pointer-events-none absolute inset-x-0 z-30 m-0 w-full appearance-none rounded-full opacity-0"
      />
    </div>
  );
};
const CardOptionContent = ({ opt, active }: { opt: ReasoningEffortOption; active: boolean }) => (
  <>
    <div className="flex w-full items-center justify-between gap-2">
      <ReasoningSignalBars bars={opt.bars} active={active} />
      <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        <span>{opt.latency}</span>
        {opt.tokenBudget && <span>· {opt.tokenBudget}</span>}
      </span>
    </div>
    <div className="flex w-full items-center justify-between gap-1.5">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
        <span>{opt.label}</span>
        {opt.badge && (
          <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
            {opt.badge}
          </span>
        )}
      </span>
      {active && <Check aria-hidden="true" className="size-3.5 shrink-0 text-foreground" />}
    </div>
    <span className="text-[11px] leading-snug text-muted-foreground">{opt.description}</span>
    <span
      aria-hidden="true"
      className="mt-auto h-1 w-full overflow-hidden rounded-full bg-foreground/[0.07] dark:bg-white/[0.08]"
    >
      <span
        className={cn(
          "block h-full rounded-full transition-colors",
          active ? "bg-foreground" : "bg-muted-foreground/35",
        )}
        style={{ width: `${opt.bars * 25}%` }}
      />
    </span>
  </>
);

const CardsGrid = ({
  options,
  current,
  disabled,
  onSelect,
}: {
  options: ReasoningEffortOption[];
  current: ReasoningEffortLevel;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => (
  <>
    {options.map((opt) => {
      const active = opt.value === current;
      return (
        <button
          key={opt.value}
          type="button"
          aria-pressed={active}
          disabled={disabled}
          onClick={() => onSelect(opt.value)}
          className={cn(reasoningEffortItemVariants({ active }), REASONING_EFFORT_FOCUS_RING)}
        >
          <CardOptionContent opt={opt} active={active} />
        </button>
      );
    })}
  </>
);

const FIELDSET_LAYOUT: Record<ReasoningEffortVariant, string> = {
  stepped: "inline-flex",
  segmented: "inline-flex",
  popover: "inline-flex",
  icon: "inline-flex",
  budget: "flex w-full justify-center",
  cards: "grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4",
};

const extractEffortOpts = (props: ReasoningEffortProps) => {
  const {
    value,
    defaultValue = "medium",
    variant = "segmented",
    modelLabel = "4.7",
    budgetLabel = "思考预算",
    showMeta = false,
    disabled = false,
    options = DEFAULT_REASONING_OPTIONS,
    onValueChange,
    className,
    ...rest
  } = props;
  return {
    value,
    defaultValue,
    variant,
    modelLabel,
    budgetLabel,
    showMeta,
    disabled,
    options,
    onValueChange,
    className,
    rest,
  };
};

type ExtractedOpts = ReturnType<typeof extractEffortOpts>;

const renderVariantBody = (
  o: ExtractedOpts,
  current: ReasoningEffortLevel,
  select: (next: ReasoningEffortLevel) => void,
) => {
  const base = { current, options: o.options, disabled: o.disabled, onSelect: select };
  if (o.variant === "stepped") {
    return <ReasoningEffortStepped {...base} modelLabel={o.modelLabel} />;
  }
  if (o.variant === "segmented") {
    return <ReasoningEffortSegmented {...base} showMeta={o.showMeta} />;
  }
  if (o.variant === "popover") return <ReasoningEffortPopover {...base} showMeta={o.showMeta} />;
  if (o.variant === "icon") return <ReasoningEffortIcon {...base} />;
  if (o.variant === "budget") {
    return <ReasoningEffortBudget {...base} budgetLabel={o.budgetLabel} />;
  }
  return <CardsGrid {...base} />;
};

export const ReasoningEffortPicker = (props: ReasoningEffortProps) => {
  const o = extractEffortOpts(props);
  const [internal, setInternal] = useState<ReasoningEffortLevel>(o.defaultValue);
  const current = o.value ?? internal;

  const select = (next: ReasoningEffortLevel) => {
    if (o.disabled) return;
    if (o.value === undefined) setInternal(next);
    o.onValueChange?.(next);
  };

  return (
    <fieldset
      aria-label="推理深度"
      data-slot="reasoning-effort"
      data-variant={o.variant}
      data-value={current}
      className={cn("m-0 min-w-0 border-0 p-0", FIELDSET_LAYOUT[o.variant], o.className)}
      {...o.rest}
    >
      {renderVariantBody(o, current, select)}
    </fieldset>
  );
};
