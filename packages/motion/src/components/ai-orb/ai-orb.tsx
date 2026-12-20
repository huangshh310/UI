"use client";

/**
 * AiOrb：多模态智能体视觉状态球与触感状态胶囊。
 * 支持流体光学球（aurora）、精密微型 OLED 矩阵（lattice）、双轨声纹光环（ring）与触感胶囊形态（pill）。
 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo, type CSSProperties, type ReactNode } from "react";
import { AuroraOrb, LatticeOrb, RingOrb, type OrbCoreProps } from "./ai-orb.parts.js";
import type { AiOrbProps, AiOrbState, AiOrbVariant } from "./ai-orb.types.js";
import { DEFAULT_AI_ORB_LABELS, ORB_FOCUS_RING, ORB_STATUS_DOT_CLASS } from "./ai-orb.variants.js";

const OrbCore = ({
  variant,
  state,
  size,
  tone,
  reduced,
}: OrbCoreProps & { variant: AiOrbVariant }) => {
  if (variant === "lattice") {
    return <LatticeOrb state={state} size={size} tone={tone} reduced={reduced} />;
  }
  if (variant === "ring") {
    return <RingOrb state={state} size={size} tone={tone} reduced={reduced} />;
  }
  return <AuroraOrb state={state} size={size} tone={tone} reduced={reduced} />;
};

const PILL_SHELL_CLASS =
  "inline-flex items-center gap-2.5 rounded-full border border-solid border-border/90 bg-card/95 py-1.5 pr-3.5 pl-1.5 font-sans text-xs font-medium text-foreground shadow-[0_2px_8px_-4px_rgba(15,23,42,0.16)] backdrop-blur-sm dark:border-white/12 dark:bg-neutral-900/90";

/** 胶囊内容：状态文字始终可见，徽标缺省时以装饰圆点呈现状态色（语义由状态文字承担） */
const OrbPillContent = ({
  state,
  displayLabel,
  badge,
  core,
}: {
  state: AiOrbState;
  displayLabel: string;
  badge?: string;
  core: ReactNode;
}) => (
  <>
    {core}
    <span data-slot="ai-orb-label" className="tracking-tight">
      {displayLabel}
    </span>
    {badge ? (
      <span
        data-slot="ai-orb-badge"
        className="rounded-full border border-solid border-border/70 bg-muted/75 px-2 py-0.5 font-mono text-[10px] font-medium tracking-tight text-muted-foreground dark:border-white/10 dark:bg-white/[0.06]"
      >
        {badge}
      </span>
    ) : (
      <span
        aria-hidden="true"
        data-slot="ai-orb-dot"
        className={cn("size-1.5 rounded-full", ORB_STATUS_DOT_CLASS[state])}
      />
    )}
  </>
);

interface OrbShellProps {
  state: AiOrbState;
  variant: AiOrbVariant;
  displayLabel: string;
  badge?: string;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
  core: ReactNode;
}

const OrbPillShell = ({ onClick, className, style, ...p }: OrbShellProps) => {
  const content = (
    <OrbPillContent state={p.state} displayLabel={p.displayLabel} badge={p.badge} core={p.core} />
  );
  if (onClick) {
    return (
      <button
        type="button"
        data-slot="ai-orb"
        data-state={p.state}
        data-variant={p.variant}
        onClick={onClick}
        style={style}
        className={cn(
          PILL_SHELL_CLASS,
          "cursor-pointer transition-all hover:border-foreground/20 hover:bg-card active:scale-[0.985] dark:hover:border-white/22",
          ORB_FOCUS_RING,
          className,
        )}
      >
        {content}
      </button>
    );
  }
  return (
    <output
      aria-label={p.displayLabel}
      data-slot="ai-orb"
      data-state={p.state}
      data-variant={p.variant}
      style={style}
      className={cn(PILL_SHELL_CLASS, className)}
    >
      {content}
    </output>
  );
};

const resolveOrbDefaults = (props: AiOrbProps) => ({
  state: props.state ?? "thinking",
  variant: props.variant ?? "aurora",
  size: props.size ?? "md",
  tone: props.tone ?? "auto",
  pill: props.pill ?? false,
});

export const AiOrb = (props: AiOrbProps) => {
  const cfg = resolveOrbDefaults(props);
  const reduced = useReducedMotion();
  const labels = useMemo(() => ({ ...DEFAULT_AI_ORB_LABELS, ...props.labels }), [props.labels]);
  const displayLabel = props.label ?? labels[cfg.state];
  const asPill = cfg.pill || Boolean(props.onClick);
  const core = (
    <OrbCore
      variant={cfg.variant}
      state={cfg.state}
      size={asPill ? "sm" : cfg.size}
      tone={cfg.tone}
      reduced={reduced}
    />
  );

  if (asPill) {
    return (
      <OrbPillShell
        state={cfg.state}
        variant={cfg.variant}
        displayLabel={displayLabel}
        badge={props.badge}
        onClick={props.onClick}
        className={props.className}
        style={props.style}
        core={core}
      />
    );
  }

  return (
    <output
      aria-label={displayLabel}
      data-slot="ai-orb"
      data-state={cfg.state}
      data-variant={cfg.variant}
      style={props.style}
      className={cn("inline-flex items-center gap-3", props.className)}
    >
      {core}
      {props.label && (
        <span
          data-slot="ai-orb-label"
          className="text-xs font-medium tracking-tight text-foreground"
        >
          {props.label}
        </span>
      )}
    </output>
  );
};
