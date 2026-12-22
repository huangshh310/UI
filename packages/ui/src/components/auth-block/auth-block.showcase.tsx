"use client";

import type { ReactNode } from "react";
import { CardFooter } from "../card/index.js";
import type { AuthBlockLabels, AuthShowcaseMetric } from "./auth-block.types.js";
import { authShowcaseVariants } from "./auth-block.variants.js";

export interface BrandShowcaseProps {
  brandName?: string;
  showcaseBadge?: ReactNode;
  showcaseTitle?: ReactNode;
  tagline?: ReactNode;
  showcaseMetrics?: AuthShowcaseMetric[];
  complianceNote?: ReactNode;
  compact: boolean;
}

const ShowcaseMetricsGrid = ({ metrics }: { metrics?: AuthShowcaseMetric[] }) => {
  if (!metrics || metrics.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-3 border-t border-solid border-border/75 pt-5 dark:border-white/10">
      {metrics.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-solid border-border/70 bg-background/80 p-3 dark:border-white/10 dark:bg-card/70"
        >
          <p className="m-0 font-mono text-base font-semibold tracking-tight text-foreground tabular-nums">
            {item.value}
          </p>
          <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">{item.label}</p>
        </div>
      ))}
    </div>
  );
};

export const BrandShowcase = ({
  brandName,
  showcaseBadge,
  showcaseTitle,
  tagline,
  showcaseMetrics,
  complianceNote,
  compact,
}: BrandShowcaseProps) => {
  const badge = showcaseBadge ?? brandName;
  const hasFooter = Boolean(showcaseMetrics?.length || complianceNote);
  return (
    <div data-slot="auth-block-showcase" className={authShowcaseVariants({ compact })}>
      <div>
        {badge && (
          <div className="inline-flex items-center gap-2 rounded-full border border-solid border-border/80 bg-background px-3 py-1 font-mono text-[11px] text-muted-foreground dark:border-white/10 dark:bg-card">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
            <span>{badge}</span>
          </div>
        )}
        {showcaseTitle && (
          <p className="m-0 mt-5 text-xl leading-snug font-semibold tracking-[-0.025em] text-foreground">
            {showcaseTitle}
          </p>
        )}
        {tagline && (
          <p className="m-0 mt-2.5 text-xs leading-relaxed text-muted-foreground">{tagline}</p>
        )}
      </div>
      {hasFooter && (
        <div className="flex flex-col gap-4">
          <ShowcaseMetricsGrid metrics={showcaseMetrics} />
          {complianceNote && (
            <p className="m-0 font-mono text-[11px] text-muted-foreground">{complianceNote}</p>
          )}
        </div>
      )}
    </div>
  );
};

export const AuthFooter = ({
  isLogin,
  disabled,
  labels,
  onToggle,
}: {
  isLogin: boolean;
  disabled?: boolean;
  labels: AuthBlockLabels;
  onToggle: () => void;
}) => (
  <CardFooter
    muted
    data-slot="auth-block-footer"
    className="justify-center gap-1.5 border-border/80 text-xs text-muted-foreground dark:border-white/10"
  >
    <span>{isLogin ? labels.noAccountPrompt : labels.hasAccountPrompt}</span>
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      className="cursor-pointer rounded-sm border-0 bg-transparent p-0 font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
    >
      {isLogin ? labels.switchToSignup : labels.switchToLogin}
    </button>
  </CardFooter>
);
