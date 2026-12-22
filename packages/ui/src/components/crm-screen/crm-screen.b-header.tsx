"use client";

import { Plus, X } from "lucide-react";
import { useId } from "react";
import { formatCrmAmount, formatCrmCount } from "./crm-screen.a-model.js";
import type { CrmScreenLabels, CrmViewTab } from "./crm-screen.types.js";
import {
  crmIconButtonClass,
  crmPrimaryButtonClass,
  crmViewTabVariants,
} from "./crm-screen.variants.js";

export interface CrmHeaderBarProps {
  title: string;
  subtitle?: string;
  totalCount: number;
  totalAmount: number;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onOpenCreate: () => void;
}

export const CrmHeaderBar = ({
  title,
  subtitle,
  totalCount,
  totalAmount,
  labels,
  formatValue,
  onOpenCreate,
}: CrmHeaderBarProps) => (
  <header
    data-slot="crm-header"
    className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-2"
  >
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 truncate text-sm font-semibold tracking-[-0.01em] text-foreground">
          {title}
        </h2>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
          {labels.companiesCount(formatCrmCount(totalCount))}
        </span>
      </div>
      {subtitle && <p className="m-0 truncate text-xs text-muted-foreground">{subtitle}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <div className="hidden items-baseline gap-1.5 @[640px]:flex">
        <span className="text-[11px] text-muted-foreground">{labels.totalPipelineLabel}</span>
        <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatCrmAmount(totalAmount, formatValue)}
        </span>
      </div>
      <button type="button" onClick={onOpenCreate} className={crmPrimaryButtonClass}>
        <Plus className="size-3.5" aria-hidden="true" />
        {labels.createCompany}
      </button>
    </div>
  </header>
);

const CrmViewTabItem = ({
  view,
  active,
  canClose,
  labels,
  onSelect,
  onClose,
}: {
  view: CrmViewTab;
  active: boolean;
  canClose: boolean;
  labels: CrmScreenLabels;
  onSelect: (viewId: string) => void;
  onClose: (viewId: string) => void;
}) => (
  <div className={crmViewTabVariants({ active })}>
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={() => onSelect(view.id)}
      className="box-border cursor-pointer appearance-none border-0 bg-transparent p-0 text-xs font-medium text-inherit outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {view.label}
    </button>
    {canClose && view.closable !== false && (
      <button
        type="button"
        aria-label={labels.closeViewLabel(view.label)}
        onClick={() => onClose(view.id)}
        className={crmIconButtonClass}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

export interface CrmViewTabsBarProps {
  views: readonly CrmViewTab[];
  activeViewId: string;
  labels: CrmScreenLabels;
  onSelectView: (viewId: string) => void;
  onCreateView: () => void;
  onCloseView: (viewId: string) => void;
}

export const CrmViewTabsBar = ({
  views,
  activeViewId,
  labels,
  onSelectView,
  onCreateView,
  onCloseView,
}: CrmViewTabsBarProps) => {
  const navId = useId();
  const canClose = views.length > 1;

  return (
    <nav
      aria-label={`${labels.viewsNavLabel} (${navId})`}
      data-slot="crm-view-tabs"
      className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border bg-background px-4 py-1.5"
    >
      {views.map((view) => (
        <CrmViewTabItem
          key={view.id}
          view={view}
          active={view.id === activeViewId}
          canClose={canClose}
          labels={labels}
          onSelect={onSelectView}
          onClose={onCloseView}
        />
      ))}
      <button
        type="button"
        onClick={onCreateView}
        className="box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-transparent px-2 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Plus className="size-3" aria-hidden="true" />
        {labels.newViewAction}
      </button>
    </nav>
  );
};
