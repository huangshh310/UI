"use client";

import { DataState, type DataStatus } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ArrowRight, CircleDot } from "lucide-react";
import type { ReactNode } from "react";
import { TONE_COLOR_MAP, type ProjectCardView } from "./project-card.model.js";
import { MemberAvatarGroup, SegmentedProgressRing } from "./project-card.parts.js";
import type {
  ProjectCardBaseProps,
  ProjectCardSurface,
  ProjectMember,
  ProjectOption,
  ProjectTask,
} from "./project-card.types.js";
import { pcActionBtn, pcFooter } from "./project-card.variants.js";

export const ProjectCardEmptyShell = ({
  props,
  status,
  titleId,
  view,
}: {
  props: ProjectCardBaseProps;
  status: DataStatus;
  titleId: string;
  view: ProjectCardView;
}) => (
  <div className="px-3.5 py-3">
    <p id={titleId} className="m-0 mb-2 truncate font-semibold text-foreground">
      {props.title ?? view.labels.defaultTitle}
    </p>
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={3}
    />
  </div>
);

export const StatusPickerPanel = ({
  statuses,
  activeStatusId,
  onSelect,
}: {
  statuses: readonly ProjectOption[];
  activeStatusId: string;
  onSelect: (id: string) => void;
}) => (
  <div
    data-slot="project-card-status-picker"
    className="flex flex-wrap gap-1.5 border-t border-border/70 px-3 py-2"
  >
    {statuses.map((opt) => {
      const tone = TONE_COLOR_MAP[opt.tone ?? "gray"];
      const active = opt.id === activeStatusId;
      return (
        <button
          key={opt.id}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(opt.id)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium transition-colors",
            active
              ? "border-border bg-accent text-foreground"
              : "border-border/60 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
          )}
        >
          <span style={{ color: tone }} className="inline-flex shrink-0" aria-hidden="true">
            {opt.icon ?? <CircleDot className="size-2.5" />}
          </span>
          <span>{opt.label}</span>
        </button>
      );
    })}
  </div>
);

const ProjectStatusTrigger = ({
  option,
  expanded,
  onClick,
}: {
  option: ProjectOption;
  expanded: boolean;
  onClick: () => void;
}) => {
  const toneColor = TONE_COLOR_MAP[option.tone ?? "gray"];
  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onClick}
      style={{ backgroundColor: `color-mix(in srgb, ${toneColor} 14%, transparent)` }}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-foreground transition-opacity hover:opacity-85"
    >
      <span aria-hidden="true" style={{ color: toneColor }} className="inline-flex items-center">
        {option.icon ?? <CircleDot className="size-3" />}
      </span>
      <span>{option.label}</span>
    </button>
  );
};

export interface CardHeadProps {
  titleId: string;
  title: ReactNode;
  dueText: string | null;
  tasks: readonly ProjectTask[];
  statusOption: ProjectOption;
  members?: readonly ProjectMember[];
  filterMember: string | null;
  hoveredTaskId: string | null;
  isOpen: boolean;
  pickingStatus: boolean;
  surface: ProjectCardSurface;
  view: ProjectCardView;
  onToggleOpen: () => void;
  onToggleStatusPicker: () => void;
  onToggleMember: (name: string) => void;
}

export const ProjectCardHead = (p: CardHeadProps) => (
  <div
    data-slot="project-card-header"
    className="flex items-center justify-between gap-2.5 px-3.5 py-3"
  >
    <div className="flex min-w-0 items-center gap-2.5">
      <SegmentedProgressRing
        tasks={p.tasks}
        hoveredTaskId={p.hoveredTaskId}
        filterMember={p.filterMember}
        surface={p.surface}
        view={p.view}
      />
      <div className="min-w-0">
        <button
          id={p.titleId}
          type="button"
          aria-expanded={p.isOpen}
          onClick={p.onToggleOpen}
          className="block max-w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left font-semibold text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          {p.title}
        </button>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <ProjectStatusTrigger
            option={p.statusOption}
            expanded={p.pickingStatus}
            onClick={p.onToggleStatusPicker}
          />
          {p.dueText && (
            <span className="text-[11px] text-muted-foreground">
              {p.view.labels.duePrefix(p.dueText)}
            </span>
          )}
        </div>
      </div>
    </div>
    {p.members && p.members.length > 0 && (
      <MemberAvatarGroup
        members={p.members}
        filterMember={p.filterMember}
        onToggleMember={p.onToggleMember}
        view={p.view}
      />
    )}
  </div>
);

export const ProjectFooter = ({
  hint,
  actionLabel,
  onAction,
  surface,
}: {
  hint: ReactNode;
  actionLabel: string;
  onAction?: () => void;
  surface: ProjectCardSurface;
}) => (
  <div data-slot="project-card-footer" className={pcFooter}>
    <span className="min-w-0 truncate">{hint}</span>
    {onAction && (
      <button type="button" onClick={onAction} className={pcActionBtn}>
        <span>{actionLabel}</span>
        {surface === "classic" && <ArrowRight className="size-3" aria-hidden="true" />}
      </button>
    )}
  </div>
);
