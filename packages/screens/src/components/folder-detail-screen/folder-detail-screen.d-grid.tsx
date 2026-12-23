"use client";

/**
 * FolderDetailScreen 文件预览网格与操作菜单部件。
 */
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

const FileCardActionMenu = (p: {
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
      aria-label={p.labels.moreActionsAriaLabel(p.file.name)}
      aria-expanded={p.open}
      data-slot="folder-detail-file-more"
      onClick={p.onToggle}
      className="box-border inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <MoreHorizontal className="size-3.5" aria-hidden="true" />
    </button>
    {p.open && (
      <div data-slot="folder-detail-file-menu" className={folderDetailMenuClass}>
        {p.actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => p.onTrigger(action.id)}
            className={cn(
              "box-border flex w-full cursor-pointer appearance-none items-center rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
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

const FolderDetailFileCard = (p: {
  file: FolderDetailFileItem;
  actions: readonly FolderDetailFileAction[];
  menuOpen: boolean;
  labels: FolderDetailScreenLabels;
  onToggleMenu: () => void;
  onOpenFile?: (file: FolderDetailFileItem) => void;
  onAction: (actionId: string) => void;
}) => (
  <article
    data-slot="folder-detail-file-card"
    data-file-id={p.file.id}
    className={folderDetailCardClass}
  >
    <button
      type="button"
      aria-label={p.labels.openFileAriaLabel(p.file.name)}
      onClick={() => p.onOpenFile?.(p.file)}
      className="box-border flex w-full cursor-pointer appearance-none flex-col border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <FolderDetailFilePreview file={p.file} labels={p.labels} />
    </button>
    <div className="flex items-start justify-between gap-1.5 px-0.5">
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[12.5px] font-semibold text-foreground">{p.file.name}</p>
        <p
          className="m-0 mt-0.5 truncate text-[11px] text-muted-foreground tabular-nums"
          title={p.labels.ownerPrefix(p.file.owner)}
        >
          {p.labels.kindLabels[p.file.kind]} · {p.file.updatedAt} · {p.file.sizeLabel}
        </p>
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

const FolderDetailEmptyState = (p: {
  isFilteredEmpty: boolean;
  labels: FolderDetailScreenLabels;
  onUploadFile?: () => void;
  onCreateFile?: () => void;
  onResetFilters: () => void;
}) => (
  <div
    data-slot={p.isFilteredEmpty ? "folder-detail-filtered-empty" : "folder-detail-empty-folder"}
    className="box-border flex flex-1 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-border bg-secondary/25 px-5 py-12 text-center"
  >
    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
      {p.isFilteredEmpty ? (
        <SearchX className="size-5" aria-hidden="true" />
      ) : (
        <FolderOpen className="size-5" aria-hidden="true" />
      )}
    </span>
    <p className="m-0 text-[13px] font-semibold text-foreground">
      {p.isFilteredEmpty ? p.labels.filteredEmptyTitle : p.labels.emptyFolderTitle}
    </p>
    <p className="m-0 max-w-md text-[12px] text-muted-foreground">
      {p.isFilteredEmpty ? p.labels.filteredEmptyDescription : p.labels.emptyFolderDescription}
    </p>
    <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
      {p.isFilteredEmpty ? (
        <button type="button" onClick={p.onResetFilters} className={folderDetailSecondaryBtnClass}>
          {p.labels.resetFiltersAction}
        </button>
      ) : (
        <>
          <button type="button" onClick={p.onCreateFile} className={folderDetailSecondaryBtnClass}>
            <FilePlus2 className="size-3.5" aria-hidden="true" />
            <span>{p.labels.createFileAction}</span>
          </button>
          <button type="button" onClick={p.onUploadFile} className={folderDetailPrimaryBtnClass}>
            <Upload className="size-3.5" aria-hidden="true" />
            <span>{p.labels.uploadFileAction}</span>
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
      className="grid grid-cols-1 gap-4 @[440px]:grid-cols-2 @[680px]:grid-cols-3 @[920px]:grid-cols-4"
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
