/**
 * ContextRing 的 SVG 环形表盘与配速刻度渲染部件。
 */
import { cn } from "@matt-ui/utils";
import type { DataStatus } from "../data-state/index.js";
import type { ContextRingTone } from "./context-ring.types.js";
import { CONTEXT_RING_ARC_CLASS, contextRingToneVariants } from "./context-ring.variants.js";

const VIEW_SIZE = 16;
const CENTER = VIEW_SIZE / 2;
const STROKE = 2.2;
const RADIUS = 6.4;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** 坐标取整到小数点后三位，避免 SSR 与客户端浮点序列化差异引发水合不匹配 */
const round3 = (value: number): number => Math.round(value * 1000) / 1000;

const RingPaceTick = ({ paceAt }: { paceAt: number }) => {
  const angle = Math.min(1, Math.max(0, paceAt)) * 2 * Math.PI;
  const inner = RADIUS - 1.6;
  const outer = RADIUS + 1.6;
  return (
    <line
      data-slot="context-ring-pace"
      x1={round3(CENTER + inner * Math.cos(angle))}
      y1={round3(CENTER + inner * Math.sin(angle))}
      x2={round3(CENTER + outer * Math.cos(angle))}
      y2={round3(CENTER + outer * Math.sin(angle))}
      strokeWidth={1.25}
      strokeLinecap="round"
      className="stroke-foreground opacity-60"
    />
  );
};

export interface RingSvgProps {
  ratio: number;
  size: number;
  status: DataStatus;
  tone: ContextRingTone;
  paceAt?: number;
}

export const RingSvg = ({ ratio, size, status, tone, paceAt }: RingSvgProps) => {
  const settled = status === "success";
  const clamped = settled ? Math.min(1, Math.max(0, ratio)) : 0;
  const trackTone =
    status === "error"
      ? "stroke-destructive/65"
      : status === "loading"
        ? "stroke-muted-foreground/35 motion-safe:animate-pulse"
        : "stroke-border dark:stroke-white/14";

  return (
    <svg
      aria-hidden="true"
      data-slot="context-ring-svg"
      width={size}
      height={size}
      viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
      className={cn(contextRingToneVariants({ tone: status === "error" ? "destructive" : tone }))}
      data-tone={status === "error" ? "destructive" : tone}
    >
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        fill="none"
        strokeWidth={STROKE}
        className={trackTone}
      />
      {clamped > 0 && (
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - clamped)}
          className={CONTEXT_RING_ARC_CLASS}
        />
      )}
      {settled && paceAt !== undefined && <RingPaceTick paceAt={paceAt} />}
    </svg>
  );
};
