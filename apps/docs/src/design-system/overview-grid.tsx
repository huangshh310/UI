import { Check, Copy, Search, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { DESIGN_MODULES, type DesignModuleCard } from "./spec-data";

const MODULE_VISUALS: Readonly<Record<string, () => ReactNode>> = {
  colors: () => (
    <div className="flex items-center gap-1.5" aria-hidden="true">
      <span className="size-4 rounded-full bg-foreground" />
      <span className="size-4 rounded-full bg-palette-blue" />
      <span className="size-4 rounded-full bg-palette-green" />
      <span className="size-4 rounded-full bg-palette-amber" />
      <span className="size-4 rounded-full bg-palette-red" />
    </div>
  ),
  typography: () => (
    <div className="flex items-baseline gap-1.5" aria-hidden="true">
      <span className="text-2xl font-semibold tracking-tight text-foreground">Ag</span>
      <span className="font-mono text-sm text-muted-foreground">0x</span>
    </div>
  ),
  radius: () => (
    <div className="flex items-center gap-2" aria-hidden="true">
      <span className="size-6 rounded-tl-[5px] border-t-2 border-l-2 border-foreground/45" />
      <span className="size-6 rounded-tl-[9px] border-t-2 border-l-2 border-foreground/45" />
      <span className="size-6 rounded-tl-[14px] border-t-2 border-l-2 border-foreground/45" />
    </div>
  ),
  shadows: () => (
    <div className="flex items-center gap-3" aria-hidden="true">
      <span className="h-7 w-9 rounded-lg bg-card shadow-xs" />
      <span className="h-7 w-9 rounded-lg bg-card shadow-lg" />
    </div>
  ),
  spacing: () => (
    <div className="flex items-end gap-1.5" aria-hidden="true">
      <span className="h-5 w-1.5 rounded-[2px] bg-foreground/20" />
      <span className="h-5 w-2.5 rounded-[2px] bg-foreground/25" />
      <span className="h-5 w-4 rounded-[2px] bg-foreground/30" />
      <span className="h-5 w-6 rounded-[2px] bg-foreground/35" />
    </div>
  ),
  motion: () => (
    <svg viewBox="0 0 40 32" className="h-7 w-9 text-foreground" aria-hidden="true">
      <path
        d="M4 28 C 12 28, 12 4, 36 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line x1="4" y1="28" x2="36" y2="28" stroke="currentColor" strokeOpacity="0.18" />
    </svg>
  ),
  iconography: () => (
    <div className="grid grid-cols-2 gap-1.5 text-muted-foreground" aria-hidden="true">
      <Search className="size-3.5" strokeWidth={1.6} />
      <Copy className="size-3.5" strokeWidth={1.6} />
      <Settings className="size-3.5" strokeWidth={1.6} />
      <Check className="size-3.5 text-foreground" strokeWidth={1.8} />
    </div>
  ),
  focus: () => (
    <span
      aria-hidden="true"
      className="inline-block h-7 w-12 rounded-lg bg-card outline-2 outline-offset-2 outline-ring"
    />
  ),
};

const DefaultVisual = () => (
  <div className="flex flex-col items-center gap-1" aria-hidden="true">
    <span className="h-1.5 w-10 rounded-full bg-foreground/15" />
    <span className="h-2 w-12 rounded-full bg-foreground" />
    <span className="h-1.5 w-10 rounded-full bg-foreground/15" />
  </div>
);

const OverviewCard = ({ item }: { item: DesignModuleCard }) => {
  const renderVisual = MODULE_VISUALS[item.id] ?? DefaultVisual;
  return (
    <a
      href={`#${item.id}`}
      className="group flex flex-col rounded-xl bg-(--site-surface) p-0.5 no-underline shadow-xs transition-shadow duration-(--ui-duration-fast) outline-none hover:shadow-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex h-24 items-center justify-center rounded-[10px] bg-(--site-stage)">
        {renderVisual()}
      </div>
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <span className="text-[13px] font-medium text-foreground">{item.title}</span>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {item.count}
        </span>
      </div>
    </a>
  );
};

export const DesignSystemOverviewGrid = () => (
  <section aria-label="设计规范总览" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
    {DESIGN_MODULES.map((item) => (
      <OverviewCard key={item.id} item={item} />
    ))}
  </section>
);
