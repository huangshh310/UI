"use client";

import { cn } from "@matt-ui/utils";
import { FilePlus2, FolderOpen, MoreHorizontal, SearchX, Upload } from "lucide-react";
import { useState } from "react";
import { resolveFileActionItems } from "./folder-detail-screen.a-model.js";
import { FolderDetailFilePreview } from "./folder-detail-screen.c-preview.js";
import type {
  FolderDetailFileAction,
  FolderDetailFileItem,
  FolderDetailScreenLabels,
} from "./folder-detail-screen.types.js";
import {
  folderDetailCardClass,
  folderDetailMenuClass,
  folderDetailPrimaryBtnClass,
  folderDetailSecondaryBtnClass,
} from "./folder-detail-screen.variants.js";

const FileCardActionMenu = ({
  file,
  actions,
  open,
  labels,
  onToggle,
  onTrigger,
}: {
  file: FolderDetailFileItem;
  actions: readonly FolderDetailFileAction[];
  open: boolean;
  labels: FolderDetailScreenLabels;
  onToggle: () => void;
  onTrigger: (actionId: string) => void;
}) => (
  <div className="relative shrink-0">
    <button
      type="button"
      aria-label={labels.moreActionsAriaLabel(file.name)}
      aria-expanded={open}
      data-slot="folder-detail-file-more"
      onClick={onToggle}
      className="box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border border-transparent bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:border-border hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <MoreHorizontal className="size-4" aria-hidden="true" />
    </button>
    {open && (
      <div data-slot="folder-detail-file-menu" className={folderDetailMenuClass}>
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => onTrigger(action.id)}
            className={cn(
              "box-border flex w-full cursor-pointer appearance-none items-center rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
              action.danger ? "text-destructive" : "text-foreground",
            )}
          >
            {action.label}
          </button>
        ))}
      </div>
    )}
  </div>
);

interface FolderDetailFileCardProps {
  file: FolderDetailFileItem;
  actions: readonly FolderDetailFileAction[];
  menuOpen: boolean;
  labels: FolderDetailScreenLabels;
  onToggleMenu: () => void;
  onOpenFile?: (file: FolderDetailFileItem) => void;
  onAction: (actionId: string) => void;
}

const FolderDetailFileCard = (p: FolderDetailFileCardProps) => (
  <article
    data-slot="folder-detail-file-card"
    data-file-id={p.file.id}
    className={folderDetailCardClass}
  >
    <button
      type="button"
      aria-label={p.labels.openFileAriaLabel(p.file.name)}
      onClick={() => p.onOpenFile?.(p.file)}
      className="box-border flex w-full flex-1 cursor-pointer appearance-none flex-col border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <FolderDetailFilePreview file={p.file} labels={p.labels} />
      <div className="flex w-full flex-1 flex-col gap-1.5 p-3.5 pb-2">
        <span className="block truncate text-sm font-semibold text-foreground">{p.file.name}</span>
        {p.file.previewSummary && (
          <span className="line-clamp-2 block text-xs text-muted-foreground">
            {p.file.previewSummary}
          </span>
        )}
      </div>
    </button>
    <div className="flex items-center justify-between gap-2 border-t border-border px-3.5 py-2 text-xs">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-muted-foreground">
        <span className="font-mono">{p.file.sizeLabel}</span>
        <span aria-hidden="true">·</span>
        <span>{p.file.updatedAt}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate" title={p.labels.ownerPrefix(p.file.owner)}>
          {p.file.owner}
        </span>
      </div>
      <FileCardActionMenu
        file={p.file}
        actions={p.actions}
        open={p.menuOpen}
        labels={p.labels}
        onToggle={p.onToggleMenu}
        onTrigger={p.onAction}
      />
    </div>
  </article>
);

const FolderDetailEmptyState = ({
  isFilteredEmpty,
  labels,
  onUploadFile,
  onCreateFile,
  onResetFilters,
}: {
  isFilteredEmpty: boolean;
  labels: FolderDetailScreenLabels;
  onUploadFile?: () => void;
  onCreateFile?: () => void;
  onResetFilters: () => void;
}) => (
  <div
    data-slot={isFilteredEmpty ? "folder-detail-filtered-empty" : "folder-detail-empty-folder"}
    className="box-border flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-5 py-12 text-center"
  >
    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
      {isFilteredEmpty ? (
        <SearchX className="size-6" aria-hidden="true" />
      ) : (
        <FolderOpen className="size-6" aria-hidden="true" />
      )}
    </span>
    <p className="m-0 text-sm font-semibold text-foreground">
      {isFilteredEmpty ? labels.filteredEmptyTitle : labels.emptyFolderTitle}
    </p>
    <p className="m-0 max-w-md text-xs text-muted-foreground">
      {isFilteredEmpty ? labels.filteredEmptyDescription : labels.emptyFolderDescription}
    </p>
    <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
      {isFilteredEmpty ? (
        <button type="button" onClick={onResetFilters} className={folderDetailSecondaryBtnClass}>
          {labels.resetFiltersAction}
        </button>
      ) : (
        <>
          <button type="button" onClick={onUploadFile} className={folderDetailSecondaryBtnClass}>
            <Upload className="size-3.5" aria-hidden="true" />
            <span>{labels.uploadFileAction}</span>
          </button>
          <button type="button" onClick={onCreateFile} className={folderDetailPrimaryBtnClass}>
            <FilePlus2 className="size-3.5" aria-hidden="true" />
            <span>{labels.createFileAction}</span>
          </button>
        </>
      )}
    </div>
  </div>
);

export interface FolderDetailGridProps {
  totalCount: number;
  visibleFiles: readonly FolderDetailFileItem[];
  defaultActions?: readonly FolderDetailFileAction[];
  labels: FolderDetailScreenLabels;
  onOpenFile?: (file: FolderDetailFileItem) => void;
  onFileAction?: (file: FolderDetailFileItem, actionId: string) => void;
  onUploadFile?: () => void;
  onCreateFile?: () => void;
  onResetFilters: () => void;
}

export const FolderDetailGrid = (p: FolderDetailGridProps) => {
  const [openMenuFileId, setOpenMenuFileId] = useState<string | null>(null);

  if (p.visibleFiles.length === 0) {
    return (
      <FolderDetailEmptyState
        isFilteredEmpty={p.totalCount > 0}
        labels={p.labels}
        onUploadFile={p.onUploadFile}
        onCreateFile={p.onCreateFile}
        onResetFilters={p.onResetFilters}
      />
    );
  }

  return (
    <div
      data-slot="folder-detail-grid"
      className="grid grid-cols-1 gap-3.5 @[560px]:grid-cols-2 @[900px]:grid-cols-3"
    >
      {p.visibleFiles.map((file) => {
        const actions = resolveFileActionItems(file, p.defaultActions, p.labels);
        const isMenuOpen = openMenuFileId === file.id;
        return (
          <FolderDetailFileCard
            key={file.id}
            file={file}
            actions={actions}
            menuOpen={isMenuOpen}
            labels={p.labels}
            onToggleMenu={() => setOpenMenuFileId(isMenuOpen ? null : file.id)}
            onOpenFile={p.onOpenFile}
            onAction={(actionId) => {
              setOpenMenuFileId(null);
              p.onFileAction?.(file, actionId);
            }}
          />
        );
      })}
    </div>
  );
};
