import { cn } from "@matt-ui/utils";
import { PanelLeft, Search } from "lucide-react";
import { ResearchBrandLogo, ResearchPixelMark } from "./research-sidebar.b-icons.js";
import type {
  ResearchBrand,
  ResearchPrimaryAction,
  ResearchSidebarLabels,
} from "./research-sidebar.types.js";
import { rsbElevatedBtnClass, rsbPrimaryBtnClass } from "./research-sidebar.variants.js";

export function ResearchHeader({
  brand,
  collapsed,
  labels,
  onToggleCollapse,
}: {
  brand: ResearchBrand;
  collapsed: boolean;
  labels: ResearchSidebarLabels;
  onToggleCollapse: () => void;
}) {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between gap-1 pl-1">
      {!collapsed ? (
        <div className="flex min-w-0 flex-1 items-center gap-2 text-foreground">
          <ResearchBrandLogo logo={brand.logo} />
          <span className="truncate text-[17px] leading-6 font-medium tracking-[-0.02em]">
            {brand.name}
          </span>
        </div>
      ) : null}
      <button
        type="button"
        aria-expanded={!collapsed}
        aria-label={collapsed ? labels.expandLabel : labels.collapseLabel}
        title={collapsed ? labels.expandLabel : labels.collapseLabel}
        onClick={onToggleCollapse}
        className={cn(rsbElevatedBtnClass("md"), collapsed && "mx-auto size-8")}
      >
        <PanelLeft size={15} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </div>
  );
}

export interface ResearchStartRowProps {
  primary?: ResearchPrimaryAction;
  onSearch?: () => void;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: ResearchSidebarLabels;
}

export function ResearchStartRow(p: ResearchStartRowProps) {
  if (!p.primary && (!p.onSearch || p.collapsed)) return null;
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {p.primary ? (
        <button
          type="button"
          aria-label={p.collapsed ? p.primary.label : undefined}
          title={p.primary.label}
          onClick={p.primary.onClick}
          className={rsbPrimaryBtnClass(p.collapsed)}
        >
          <ResearchPixelMark
            tone="primary"
            busy={Boolean(p.primary.busy)}
            reducedMotion={p.reducedMotion}
          />
          {!p.collapsed ? (
            <>
              <span className="min-w-0 flex-1 truncate text-left">{p.primary.label}</span>
              {p.primary.shortcut ? (
                <span className="shrink-0 text-[11px] font-medium text-primary-foreground/60">
                  {p.primary.shortcut}
                </span>
              ) : null}
            </>
          ) : null}
        </button>
      ) : null}
      {!p.collapsed && p.onSearch ? (
        <button
          type="button"
          aria-label={p.labels.searchLabel}
          title={p.labels.searchLabel}
          onClick={p.onSearch}
          className={rsbElevatedBtnClass("lg")}
        >
          <Search size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
