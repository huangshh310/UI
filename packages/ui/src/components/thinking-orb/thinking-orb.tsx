"use client";

/**
 * ThinkingOrb：零依赖 WebGL 液态丝绸思考球，支持 9 种 AI 认知态流体色温平滑形变、柔和凹槽托盘、呼吸光环与状态胶囊。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useRef } from "react";
import { useAutoDarkTheme, useOrbFluidLoop } from "./thinking-orb-runtime.js";
import type {
  ThinkingOrbLabelPlacement,
  ThinkingOrbProps,
  ThinkingOrbState,
  ThinkingOrbVariant,
} from "./thinking-orb.types.js";
import {
  DEFAULT_THINKING_ORB_LABELS,
  ORB_STATE_ACCENTS,
  thinkingOrbFrameVariants,
  thinkingOrbLabelVariants,
  thinkingOrbRootVariants,
} from "./thinking-orb.variants.js";

const ThinkingOrbDecor = ({
  variant,
  state,
}: {
  variant: ThinkingOrbVariant;
  state: ThinkingOrbState;
}) => {
  if (variant !== "halo") return null;
  const accent = ORB_STATE_ACCENTS[state] ?? ORB_STATE_ACCENTS.working;
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-full blur-xl transition-colors duration-(--ui-duration-slow)"
        style={{ background: `radial-gradient(circle, ${accent.haloTint} 0%, transparent 72%)` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rounded-full border border-solid border-foreground/[0.06] dark:border-white/[0.08]"
      />
    </>
  );
};

const ThinkingOrbCaption = ({
  label,
  state,
  placement,
  paused,
}: {
  label: string;
  state: ThinkingOrbState;
  placement: ThinkingOrbLabelPlacement;
  paused: boolean;
}) => {
  const accent = ORB_STATE_ACCENTS[state] ?? ORB_STATE_ACCENTS.working;
  return (
    <span data-slot="thinking-orb-label" className={thinkingOrbLabelVariants({ placement })}>
      <span
        data-slot="thinking-orb-indicator"
        aria-hidden="true"
        className="relative flex size-2 shrink-0 items-center justify-center"
      >
        {!paused && (
          <span
            className="absolute inline-flex size-full animate-ping rounded-full opacity-55"
            style={{ backgroundColor: accent.dot }}
          />
        )}
        <span
          className="relative inline-flex size-1.5 rounded-full transition-colors duration-(--ui-duration-normal)"
          style={{ backgroundColor: accent.dot, boxShadow: `0 0 8px ${accent.glow}` }}
        />
      </span>
      <span>{label}</span>
    </span>
  );
};

const resolveOrbDefaults = (props: ThinkingOrbProps) => ({
  state: props.state ?? "working",
  variant: props.variant ?? "minimal",
  size: props.size ?? 64,
  speed: props.speed ?? 1,
  paused: props.paused ?? false,
  showLabel: props.showLabel ?? false,
  labelPlacement: props.labelPlacement ?? "bottom",
  interactive: props.interactive ?? false,
});

const resolveFrameSize = (size: number, variant: ThinkingOrbVariant): number => {
  if (variant === "minimal") return size;
  const pad =
    variant === "halo"
      ? Math.max(10, Math.round(size * 0.1))
      : Math.max(8, Math.round(size * 0.08));
  return size + pad;
};

interface ThinkingOrbViewProps {
  opts: ReturnType<typeof resolveOrbDefaults>;
  frameClass: string;
  frameSize: number;
  aria: string;
  resolvedLabel: string;
  hasVisibleLabel: boolean;
  className?: string;
  style?: ThinkingOrbProps["style"];
  canvasNode: React.ReactNode;
}

const ThinkingOrbView = (p: ThinkingOrbViewProps) => {
  const frameInner = (
    <>
      <ThinkingOrbDecor variant={p.opts.variant} state={p.opts.state} />
      {p.canvasNode}
    </>
  );

  if (!p.hasVisibleLabel) {
    return (
      <output
        data-slot="thinking-orb"
        data-state={p.opts.state}
        data-variant={p.opts.variant}
        aria-label={p.aria}
        className={cn(p.frameClass, p.className)}
        style={{ width: p.frameSize, height: p.frameSize, ...p.style }}
      >
        {frameInner}
      </output>
    );
  }
  return (
    <output
      data-slot="thinking-orb"
      data-state={p.opts.state}
      data-variant={p.opts.variant}
      aria-label={p.aria}
      className={cn(
        thinkingOrbRootVariants({ hasLabel: true, placement: p.opts.labelPlacement }),
        p.className,
      )}
      style={p.style}
    >
      <span
        data-slot="thinking-orb-frame"
        className={p.frameClass}
        style={{ width: p.frameSize, height: p.frameSize }}
      >
        {frameInner}
      </span>
      <ThinkingOrbCaption
        label={p.resolvedLabel}
        state={p.opts.state}
        placement={p.opts.labelPlacement}
        paused={p.opts.paused}
      />
    </output>
  );
};

export const ThinkingOrb = (props: ThinkingOrbProps) => {
  const opts = resolveOrbDefaults(props);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDark = useAutoDarkTheme(props.dark, canvasRef);
  const labels = useMemo(
    () => ({ ...DEFAULT_THINKING_ORB_LABELS, ...props.labels }),
    [props.labels],
  );

  useOrbFluidLoop(canvasRef, {
    state: opts.state,
    size: opts.size,
    speed: opts.speed,
    isDark,
    paused: opts.paused,
    interactive: opts.interactive,
  });

  const resolvedLabel = props.label ?? labels[opts.state];
  const frameSize = resolveFrameSize(opts.size, opts.variant);
  return (
    <ThinkingOrbView
      opts={opts}
      frameClass={thinkingOrbFrameVariants({
        variant: opts.variant,
        interactive: opts.interactive,
      })}
      frameSize={frameSize}
      aria={props["aria-label"] ?? labels.ariaLabel(resolvedLabel)}
      resolvedLabel={resolvedLabel}
      hasVisibleLabel={Boolean(props.label) || opts.showLabel}
      className={props.className}
      style={props.style}
      canvasNode={
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="relative block rounded-full"
          style={{ width: opts.size, height: opts.size }}
        />
      }
    />
  );
};
