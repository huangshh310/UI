"use client";

/**
 * ReasoningEffort stepped 形态：
 * 悬停或拖拽时由胶囊轨道顶部液态隆起磨砂肩峰与模型/档位读数，松手自动吸附并折回轨道，
 * 搭配钴蓝镜面填充、递增精密刻度线与可伸展陶瓷白滑块。
 */
import { cn } from "@matt-ui/utils";
import { type PointerEvent, useId, useState } from "react";
import {
  STEPPED_BUMP_H,
  STEPPED_H,
  STEPPED_PAD,
  STEPPED_TRACK_H,
  STEPPED_W,
  type SteppedAnim,
  THUMB_DRAG_W,
  THUMB_REST_W,
  TICK_HEIGHTS,
  buildSteppedShell,
  posFromClientX,
  stopCenterX,
  useSteppedMotion,
} from "./reasoning-effort-shell.js";
import type { ReasoningEffortLevel, ReasoningEffortOption } from "./reasoning-effort.types.js";
import { useEffortLabels } from "./reasoning-effort.labels.js";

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

export interface ReasoningSteppedProps {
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

export const ReasoningEffortStepped = (p: ReasoningSteppedProps) => {
  const gradId = useId();
  const s = useSteppedInput(p);
  const activeOpt = p.options[Math.round(s.anim.pos)] ?? p.options[s.activeIdx] ?? p.options[0]!;
  const labels = useEffortLabels();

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
        aria-label={labels.stepped}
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
