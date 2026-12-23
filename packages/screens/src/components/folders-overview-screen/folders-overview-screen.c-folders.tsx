"use client";

/**
 * FoldersOverviewScreen 紧凑横排文件夹卡片网格与统一列表视图。
 */
import { Folder, FolderSearch, Lock, Users } from "lucide-react";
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

const FolderCollaboratorStack = (p: {
  collaborators?: readonly FoldersOverviewCollaborator[];
  labels: FoldersOverviewScreenLabels;
}) => {
  if (!p.collaborators || p.collaborators.length === 0) return null;
  const visible = p.collaborators.slice(0, 2);
  const extra = p.collaborators.length - visible.length;
  const names = p.collaborators.map((item) => item.name).join("、");
  return (
    <span
      aria-label={p.labels.collaboratorsAriaLabel(names)}
      title={names}
      className="inline-flex shrink-0 items-center -space-x-1"
    >
      {visible.map((member) => (
        <span
          key={member.id}
          className="inline-flex size-5 items-center justify-center rounded-full border border-card bg-secondary text-[9px] font-semibold text-secondary-foreground"
        >
          {getFolderCollaboratorInitials(member)}
        </span>
      ))}
      {extra > 0 && (
        <span className="inline-flex size-5 items-center justify-center rounded-full border border-card bg-muted font-mono text-[9px] font-medium text-muted-foreground">
          +{extra}
        </span>
      )}
    </span>
  );
};

const FolderGridCard = (p: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect?: (folder: FoldersOverviewFolderItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-card"
    data-folder-id={p.folder.id}
    onClick={() => p.onSelect?.(p.folder)}
    className={foldersOverviewCardClass}
  >
    <span
      className={foldersOverviewToneVariants({ tone: p.folder.tone ?? "primary", size: "md" })}
      aria-hidden="true"
    >
      <Folder className="size-4 fill-current/15" />
    </span>
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1.5">
        <span className="truncate text-[12.5px] font-semibold text-foreground">
          {p.folder.name}
        </span>
        {p.folder.archived && (
          <span className={foldersOverviewBadgeVariants({ kind: "archived" })}>
            {p.labels.archivedBadge}
          </span>
        )}
      </div>
      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
        {p.folder.shared ? (
          <Users className="size-3 shrink-0" aria-hidden="true" />
        ) : (
          <Lock className="size-3 shrink-0" aria-hidden="true" />
        )}
        <span className="truncate">
          {p.folder.shared ? p.labels.sharedBadge : "私有"} ·{" "}
          {p.labels.filesCountLabel(formatFoldersOverviewNumber(p.folder.fileCount, p.formatValue))}
        </span>
      </div>
    </div>
    <FolderCollaboratorStack collaborators={p.folder.collaborators} labels={p.labels} />
  </button>
);

const FolderRowBadges = (p: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
}) => (
  <>
    {p.folder.shared && (
      <span className={foldersOverviewBadgeVariants({ kind: "shared" })}>
        {p.labels.sharedBadge}
      </span>
    )}
    {p.folder.archived && (
      <span className={foldersOverviewBadgeVariants({ kind: "archived" })}>
        {p.labels.archivedBadge}
      </span>
    )}
  </>
);

const FolderListRow = (p: {
  folder: FoldersOverviewFolderItem;
  labels: FoldersOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onSelect?: (folder: FoldersOverviewFolderItem) => void;
}) => (
  <button
    type="button"
    data-slot="folders-overview-row"
    data-folder-id={p.folder.id}
    onClick={() => p.onSelect?.(p.folder)}
    className={foldersOverviewRowClass}
  >
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span
        className={foldersOverviewToneVariants({ tone: p.folder.tone ?? "primary", size: "sm" })}
        aria-hidden="true"
      >
        <Folder className="size-3.5 fill-current/15" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[12.5px] font-semibold text-foreground">
            {p.folder.name}
          </span>
          <FolderRowBadges folder={p.folder} labels={p.labels} />
        </div>
        {p.folder.description && (
          <span className="block truncate text-[11.5px] text-muted-foreground">
            {p.folder.description}
          </span>
        )}
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-3.5 text-[11.5px] text-muted-foreground tabular-nums">
      <span className="hidden font-mono @[520px]:inline">
        {p.labels.filesCountLabel(formatFoldersOverviewNumber(p.folder.fileCount, p.formatValue))}
      </span>
      <FolderCollaboratorStack collaborators={p.folder.collaborators} labels={p.labels} />
      <span className="shrink-0">{p.folder.updatedAt}</span>
    </div>
  </button>
);

const FoldersFilteredEmpty = (p: { labels: FoldersOverviewScreenLabels; onReset: () => void }) => (
  <div
    data-slot="folders-overview-filtered-empty"
    className="box-border flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/30 px-4 py-10 text-center"
  >
    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
      <FolderSearch className="size-4" aria-hidden="true" />
    </span>
    <p className="m-0 text-[13px] font-semibold text-foreground">{p.labels.filteredEmptyTitle}</p>
    <p className="m-0 max-w-sm text-[12px] text-muted-foreground">
      {p.labels.filteredEmptyDescription}
    </p>
    <button
      type="button"
      onClick={p.onReset}
      className="box-border mt-1 cursor-pointer appearance-none rounded-lg border-0 bg-card px-3 py-1.5 text-[12px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {p.labels.resetFiltersAction}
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
      <div
        data-slot="folders-overview-list"
        className="divide-y divide-border/60 overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]"
      >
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
      className="grid grid-cols-1 gap-3 @[540px]:grid-cols-2 @[860px]:grid-cols-3"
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
