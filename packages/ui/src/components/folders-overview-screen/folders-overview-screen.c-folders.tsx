"use client";

import { Folder, FolderSearch, Users } from "lucide-react";
import {
  formatFoldersOverviewNumber,
  getFolderCollaboratorInitials,
} from "./folders-overview-screen.a-model.js";
import type {
  FoldersOverviewCollaborator,
  FoldersOverviewFolderItem,
  FoldersOverviewScreenLabels,
  FoldersOverviewViewMode,
} from "./folders-overview-screen.types.js";
import {
  foldersOverviewBadgeVariants,
  foldersOverviewCardClass,
  foldersOverviewRowClass,
  foldersOverviewToneVariants,
} from "./folders-overview-screen.variants.js";

const FolderCollaboratorStack = ({
  collaborators,
  labels,
}: {
  collaborators?: readonly FoldersOverviewCollaborator[];
  labels: FoldersOverviewScreenLabels;
}) => {
  if (!collaborators || collaborators.length === 0) return null;
  const visible = collaborators.slice(0, 3);
  const extra = collaborators.length - visible.length;
  const names = collaborators.map((item) => item.name).join("、");
  return (
    <span
      aria-label={labels.collaboratorsAriaLabel(names)}
      title={names}
      className="inline-flex shrink-0 items-center -space-x-1.5"
    >
      {visible.map((member) => (
        <span
          key={member.id}
          className="inline-flex size-6 items-center justify-center rounded-full border border-card bg-secondary text-[10px] font-semibold text-secondary-foreground"
        >
          {getFolderCollaboratorInitials(member)}
        </span>
      ))}
      {extra > 0 && (
        <span className="inline-flex size-6 items-center justify-center rounded-full border border-card bg-muted font-mono text-[10px] font-medium text-muted-foreground">
          +{extra}
        </span>
      )}
    </span>
  );
};

const FolderStatusBadges = ({
  folder,
  labels,
}: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
}) => (
  <span className="inline-flex flex-wrap items-center gap-1">
    {folder.pinned && (
      <span className={foldersOverviewBadgeVariants({ kind: "pinned" })}>{labels.pinnedBadge}</span>
    )}
    {folder.shared && (
      <span className={foldersOverviewBadgeVariants({ kind: "shared" })}>{labels.sharedBadge}</span>
    )}
    {folder.archived && (
      <span className={foldersOverviewBadgeVariants({ kind: "archived" })}>
        {labels.archivedBadge}
      </span>
    )}
  </span>
);

const FolderGridCard = ({
  folder,
  labels,
  formatValue,
  onSelect,
}: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect?: (folder: FoldersOverviewFolderItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-card"
    data-folder-id={folder.id}
    onClick={() => onSelect?.(folder)}
    className={foldersOverviewCardClass}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <span
        className={foldersOverviewToneVariants({ tone: folder.tone ?? "primary", size: "md" })}
        aria-hidden="true"
      >
        <Folder className="size-5" />
      </span>
      <FolderStatusBadges folder={folder} labels={labels} />
    </div>
    <div className="min-w-0">
      <span className="block truncate text-sm font-semibold text-foreground">{folder.name}</span>
      {folder.description && (
        <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
          {folder.description}
        </span>
      )}
    </div>
    <div className="mt-auto flex w-full items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
      <span className="font-mono text-muted-foreground">
        {labels.filesCountLabel(formatFoldersOverviewNumber(folder.fileCount, formatValue))}
      </span>
      <div className="flex items-center gap-2">
        <FolderCollaboratorStack collaborators={folder.collaborators} labels={labels} />
        <span className="shrink-0 text-muted-foreground">{folder.updatedAt}</span>
      </div>
    </div>
  </button>
);

const FolderListRow = ({
  folder,
  labels,
  formatValue,
  onSelect,
}: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect?: (folder: FoldersOverviewFolderItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-row"
    data-folder-id={folder.id}
    onClick={() => onSelect?.(folder)}
    className={foldersOverviewRowClass}
  >
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span
        className={foldersOverviewToneVariants({ tone: folder.tone ?? "primary", size: "sm" })}
        aria-hidden="true"
      >
        <Folder className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-foreground">{folder.name}</span>
          <FolderStatusBadges folder={folder} labels={labels} />
        </div>
        {folder.description && (
          <span className="block truncate text-xs text-muted-foreground">{folder.description}</span>
        )}
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-4 text-xs">
      <span className="hidden items-center gap-1 font-mono text-muted-foreground @[520px]:inline-flex">
        {labels.filesCountLabel(formatFoldersOverviewNumber(folder.fileCount, formatValue))}
      </span>
      <FolderCollaboratorStack collaborators={folder.collaborators} labels={labels} />
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <Users className="size-3.5 @[520px]:hidden" aria-hidden="true" />
        <span>{labels.updatedAtPrefix(folder.updatedAt)}</span>
      </span>
    </div>
  </button>
);

const FoldersFilteredEmpty = ({
  labels,
  onReset,
}: {
  labels: FoldersOverviewScreenLabels;
  onReset: () => void;
}) => (
  <div
    data-slot="folders-overview-filtered-empty"
    className="box-border flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center"
  >
    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
      <FolderSearch className="size-5" aria-hidden="true" />
    </span>
    <p className="m-0 text-sm font-semibold text-foreground">{labels.filteredEmptyTitle}</p>
    <p className="m-0 max-w-sm text-xs text-muted-foreground">{labels.filteredEmptyDescription}</p>
    <button
      type="button"
      onClick={onReset}
      className="box-border mt-1 cursor-pointer appearance-none rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {labels.resetFiltersAction}
    </button>
  </div>
);

export interface FoldersOverviewCollectionProps {
  folders: readonly FoldersOverviewFolderItem[];
  viewMode: FoldersOverviewViewMode;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelectFolder?: (folder: FoldersOverviewFolderItem) => void;
  onResetFilters: () => void;
}

export const FoldersOverviewCollection = (p: FoldersOverviewCollectionProps) => {
  if (p.folders.length === 0) {
    return <FoldersFilteredEmpty labels={p.labels} onReset={p.onResetFilters} />;
  }
  if (p.viewMode === "list") {
    return (
      <div data-slot="folders-overview-list" className="flex flex-col gap-2">
        {p.folders.map((folder) => (
          <FolderListRow
            key={folder.id}
            folder={folder}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelect={p.onSelectFolder}
          />
        ))}
      </div>
    );
  }
  return (
    <div
      data-slot="folders-overview-grid"
      className="grid grid-cols-1 gap-3 @[540px]:grid-cols-2 @[880px]:grid-cols-3"
    >
      {p.folders.map((folder) => (
        <FolderGridCard
          key={folder.id}
          folder={folder}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelect={p.onSelectFolder}
        />
      ))}
    </div>
  );
};
