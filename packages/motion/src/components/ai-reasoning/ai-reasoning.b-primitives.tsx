"use client";

import { cn } from "@matt-ui/utils";
import { ChevronUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { AiReasoningStep } from "./ai-reasoning.types.js";
import {
  REASONING_COLLAPSE_TRANSITION,
  REASONING_EASE,
  REASONING_FOCUS_RING,
  REASONING_SHIMMER_GRADIENT,
  REASONING_SHIMMER_KEYFRAMES,
} from "./ai-reasoning.variants.js";

const SHIMMER_BASE_STYLE: CSSProperties = {
  backgroundColor: "var(--ui-muted-foreground)",
  backgroundImage: REASONING_SHIMMER_GRADIENT,
  backgroundSize: "300% 100%",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "100% 0",
};

/** 2.25s 字形裁切扫光文本（支持 prefers-reduced-motion 静态降级） */
export function ReasoningShimmerSpan({
  text,
  active,
  reduced,
  className,
}: {
  text: ReactNode;
  active: boolean;
  reduced: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shimmerOn = active && !reduced && typeof text === "string";

  useEffect(() => {
    const el = ref.current;
    if (!shimmerOn || !el || typeof el.animate !== "function") return;
    const anim = el.animate(REASONING_SHIMMER_KEYFRAMES, {
      duration: 2250,
      iterations: Infinity,
      easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
    });
    return () => anim.cancel();
  }, [shimmerOn]);

  return (
    <span
      ref={ref}
      data-slot="ai-reasoning-shimmer"
      data-shimmer={shimmerOn ? "true" : "false"}
      className={cn("inline-block", className, shimmerOn && "bg-clip-text text-transparent")}
      style={shimmerOn ? SHIMMER_BASE_STYLE : undefined}
    >
      {text}
    </span>
  );
}

/** 12x12 折叠指示箭头（展开朝上，折叠旋转 180deg 朝下） */
export function ReasoningChevron({ expanded }: { expanded: boolean }) {
  return (
    <ChevronUp
      aria-hidden="true"
      strokeWidth={1.8}
      className={cn(
        "size-3 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
        expanded ? "rotate-0" : "rotate-180",
      )}
    />
  );
}

/** 垂直轻模糊文本切换器（对齐参考组件 swap 过渡） */
export function ReasoningSwapText({
  swapKey,
  reduced,
  className,
  children,
}: {
  swapKey: string | number;
  reduced: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("relative inline-grid items-center overflow-hidden", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={swapKey}
          initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
          transition={reduced ? { duration: 0 } : { duration: 0.24, ease: REASONING_EASE }}
          className="col-start-1 row-start-1 inline-flex items-center truncate"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** 等宽数字垂直滚动计数器 */
export function ReasoningRollingNumber({ value, reduced }: { value: number; reduced: boolean }) {
  return (
    <span className="inline-grid overflow-hidden text-center tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduced ? false : { opacity: 0, y: 5, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5, filter: "blur(2px)" }}
          transition={reduced ? { duration: 0 } : { duration: 0.22, ease: REASONING_EASE }}
          className="col-start-1 row-start-1 inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** 双色完成摘要（主动词深中性灰 + 耗时辅助灰） */
export function ReasoningSummaryLabel({ verb, suffix }: { verb: ReactNode; suffix?: ReactNode }) {
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className="font-medium text-foreground/80">{verb}</span>
      {suffix !== undefined && (
        <span className="font-normal text-muted-foreground tabular-nums">{suffix}</span>
      )}
    </span>
  );
}

/** 完成态顶栏标题：优先渲染自定义 title，否则使用双色摘要 */
export function ReasoningDoneLabel({
  title,
  verb,
  suffix,
}: {
  title?: ReactNode;
  verb: ReactNode;
  suffix?: ReactNode;
}) {
  if (title !== undefined) {
    return <span className="font-medium text-foreground/80">{title}</span>;
  }
  return <ReasoningSummaryLabel verb={verb} suffix={suffix} />;
}

/** 无框流式顶栏通用触发按钮 */
export function ReasoningTriggerButton({
  isThinking,
  isOpen,
  regionId,
  onToggle,
  children,
}: {
  isThinking: boolean;
  isOpen: boolean;
  regionId: string;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={isOpen ? regionId : undefined}
      data-slot="ai-reasoning-trigger"
      onClick={isThinking ? undefined : onToggle}
      className={cn(
        "m-0 inline-flex min-h-5 max-w-full self-start items-center gap-1.5 rounded border-0 bg-transparent p-0 text-left text-[13px] leading-[18px] tracking-[-0.005em]",
        REASONING_FOCUS_RING,
        isThinking ? "cursor-default" : "cursor-pointer",
      )}
    >
      {children}
      {!isThinking && <ReasoningChevron expanded={isOpen} />}
    </button>
  );
}

/** 平滑高度折叠容器 */
export function ReasoningCollapsePanel({
  open,
  regionId,
  reduced,
  className,
  children,
}: {
  open: boolean;
  regionId: string;
  reduced: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="reasoning-panel"
          id={regionId}
          data-slot="ai-reasoning-collapsible"
          initial={reduced ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={reduced ? { duration: 0 } : REASONING_COLLAPSE_TRANSITION}
          className={cn("overflow-hidden", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** ticker 与 timer 展开态共用的左侧竖线推演轨迹列表 */
export function ReasoningTraceList({
  steps,
  ariaLabel,
}: {
  steps: readonly AiReasoningStep[];
  ariaLabel: string;
}) {
  return (
    <ol
      aria-label={ariaLabel}
      data-slot="ai-reasoning-trace"
      className="m-0 mt-1.5 flex list-none flex-col gap-1 border-0 border-l border-solid border-border/80 py-0 pr-0 pl-3"
    >
      {steps.map((step) => (
        <li
          key={step.id}
          className="m-0 text-[13px] leading-5 font-normal tracking-[-0.005em] text-muted-foreground"
        >
          {step.detail ? `${step.title} ${step.detail}` : step.title}
        </li>
      ))}
    </ol>
  );
}
