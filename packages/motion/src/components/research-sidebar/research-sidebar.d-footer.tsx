import { cn } from "@matt-ui/utils";
import { ChevronDown, ChevronRight, ChevronsUpDown } from "lucide-react";
import { researchUserInitials } from "./research-sidebar.a-model.js";
import { ResearchSourceGlyph } from "./research-sidebar.b-icons.js";
import type {
  ResearchModelOption,
  ResearchSidebarLabels,
  ResearchSidebarSurface,
  ResearchSourcesSummary,
  ResearchUser,
} from "./research-sidebar.types.js";
import {
  rsbFootCardClass,
  rsbSwitchThumbClass,
  rsbSwitchTrackClass,
} from "./research-sidebar.variants.js";

function SourcesSummaryRow({
  sources,
  labels,
}: {
  sources: ResearchSourcesSummary;
  labels: ResearchSidebarLabels;
}) {
  const apps = (sources.apps ?? []).slice(0, 4);
  const text = sources.label ?? labels.sourcesUnit(sources.count);
  const content = (
    <>
      <span className="flex items-center gap-1">
        {apps.map((app) => (
          <span
            key={app.id}
            title={app.label}
            className="inline-flex size-6 items-center justify-center rounded-md bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]"
          >
            <ResearchSourceGlyph tone={app.tone} icon={app.icon} />
          </span>
        ))}
      </span>
      <span className="ml-auto inline-flex items-center gap-0.5 text-xs text-muted-foreground tabular-nums">
        <span>{text}</span>
        <ChevronRight size={13} strokeWidth={1.6} aria-hidden="true" />
      </span>
    </>
  );

  if (sources.onClick) {
    return (
      <button
        type="button"
        onClick={sources.onClick}
        className="mb-1 flex h-10 w-full cursor-pointer items-center gap-2 rounded-md border-0 border-b border-border/70 bg-transparent px-2 text-left transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {content}
      </button>
    );
  }
  return (
    <div className="mb-1 flex h-10 w-full items-center gap-2 border-b border-border/70 px-2">
      {content}
    </div>
  );
}

export interface ResearchFootCardProps {
  sources?: ResearchSourcesSummary;
  model?: ResearchModelOption;
  deepResearch?: boolean;
  showDeepResearch: boolean;
  surface: ResearchSidebarSurface;
  collapsed: boolean;
  labels: ResearchSidebarLabels;
  onToggleDeepResearch: () => void;
}

function ModelTriggerBtn({ model, collapsed }: { model: ResearchModelOption; collapsed: boolean }) {
  return (
    <button
      type="button"
      title={model.name}
      aria-label={collapsed ? model.name : undefined}
      onClick={model.onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent text-[13px] font-medium text-foreground transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
        collapsed ? "size-8 justify-center p-0" : "h-7 min-w-0 px-1.5",
      )}
    >
      <span className="inline-flex size-3.5 shrink-0 items-center justify-center text-muted-foreground">
        <ResearchSourceGlyph tone="brand" icon={model.logo} />
      </span>
      {!collapsed ? (
        <>
          <span className="truncate">{model.name}</span>
          <ChevronDown
            size={12}
            strokeWidth={1.7}
            aria-hidden="true"
            className="text-muted-foreground"
          />
        </>
      ) : null}
    </button>
  );
}

function DeepResearchControl({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1.5 pr-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={onToggle}
        className={rsbSwitchTrackClass(checked)}
      >
        <span aria-hidden="true" className={rsbSwitchThumbClass(checked)} />
      </button>
    </div>
  );
}

export function ResearchFootCard(p: ResearchFootCardProps) {
  if (!p.sources && !p.model && !p.showDeepResearch) return null;
  return (
    <div className={rsbFootCardClass(p.surface, p.collapsed)}>
      {!p.collapsed && p.sources ? (
        <SourcesSummaryRow sources={p.sources} labels={p.labels} />
      ) : null}
      <div className="flex h-8 items-center justify-between gap-2 px-1">
        {p.model ? <ModelTriggerBtn model={p.model} collapsed={p.collapsed} /> : null}
        {!p.collapsed && p.showDeepResearch ? (
          <DeepResearchControl
            checked={Boolean(p.deepResearch)}
            label={p.labels.deepResearchLabel}
            onToggle={p.onToggleDeepResearch}
          />
        ) : null}
      </div>
    </div>
  );
}

function ResearchAvatar({ user }: { user: ResearchUser }) {
  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className="size-8 shrink-0 rounded-full object-cover ring-1 ring-border"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-foreground ring-1 ring-border"
    >
      {researchUserInitials(user.name)}
    </span>
  );
}

export function ResearchUserFooter({
  user,
  collapsed,
}: {
  user: ResearchUser;
  collapsed: boolean;
}) {
  if (collapsed) {
    return (
      <div title={user.name} className="mx-auto flex items-center justify-center pt-0.5">
        <ResearchAvatar user={user} />
      </div>
    );
  }
  const inner = (
    <>
      <ResearchAvatar user={user} />
      <div className="min-w-0 flex-1 text-left">
        <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
          {user.name}
        </p>
        {user.detail ? (
          <p className="m-0 truncate text-xs leading-4 text-muted-foreground">{user.detail}</p>
        ) : null}
      </div>
      <ChevronsUpDown
        size={14}
        strokeWidth={1.6}
        aria-hidden="true"
        className="shrink-0 text-muted-foreground"
      />
    </>
  );
  if (user.onClick) {
    return (
      <button
        type="button"
        onClick={user.onClick}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-1 py-1.5 transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {inner}
      </button>
    );
  }
  return <div className="flex w-full items-center gap-2.5 px-1 py-1.5">{inner}</div>;
}
