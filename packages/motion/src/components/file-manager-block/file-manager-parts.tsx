"use client";

/**
 * FileManagerBlock 的子区块：顶部操作栏、目录筛选卡与文件列表。
 */
import { cn } from "@matt-ui/utils";
import { FileArchive, FileCode2, FileText, Folder, UploadCloud } from "lucide-react";
import type { ReactNode } from "react";
import type { FolderSummary } from "./file-manager-block.model.js";
import type { FileManagerBlockItem, FileManagerBlockLabels } from "./file-manager-block.types.js";
import { FOLDER_CARD_BASE, FOLDER_CARD_STATE } from "./file-manager-block.variants.js";

/** 文件行展示所需的格式化与文案 */
export interface FileRowView {
  labels: FileManagerBlockLabels;
  formatSize: (bytes: number) => string;
  formatDate: (value: Date | string | number) => string;
}

const renderFileIcon = (fileName: string) => {
  if (fileName.endsWith(".md") || fileName.endsWith(".txt")) {
    return <FileText aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />;
  }
  if (fileName.endsWith(".tgz") || fileName.endsWith(".zip")) {
    return <FileArchive aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />;
  }
  return <FileCode2 aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />;
};

export const UploadHeader = ({
  titleId,
  title,
  description,
  fileCount,
  open,
  labels,
  onToggle,
}: {
  titleId: string;
  title: ReactNode;
  description?: ReactNode;
  fileCount: number | null;
  open: boolean;
  labels: FileManagerBlockLabels;
  onToggle?: () => void;
}) => (
  <div
    data-slot="file-manager-header"
    className="flex flex-wrap items-center justify-between gap-3"
  >
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <h2 id={titleId} className="m-0 text-sm font-semibold tracking-[-0.015em] text-foreground">
          {title}
        </h2>
        {fileCount !== null && (
          <span className="rounded-full border border-solid border-border/80 bg-secondary/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums dark:border-white/10">
            {labels.fileCount(fileCount)}
          </span>
        )}
      </div>
      {description && <p className="m-0 mt-0.5 text-xs text-muted-foreground">{description}</p>}
    </div>
    {onToggle && <UploadToggle open={open} labels={labels} onToggle={onToggle} />}
  </div>
);

const UploadToggle = ({
  open,
  labels,
  onToggle,
}: {
  open: boolean;
  labels: FileManagerBlockLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    onClick={onToggle}
    className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-primary bg-primary px-3.5 font-sans text-xs font-medium text-primary-foreground shadow-xs transition-[opacity,transform] active:scale-[0.98] hover:opacity-92 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
  >
    <UploadCloud aria-hidden="true" className="size-3.5" />
    <span>{open ? labels.collapseUpload : labels.upload}</span>
  </button>
);

const FolderCardItem = ({
  folder,
  active,
  compact,
  labels,
  onSelect,
}: {
  folder: FolderSummary;
  active: boolean;
  compact: boolean;
  labels: FileManagerBlockLabels;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onSelect}
    className={cn(
      FOLDER_CARD_BASE,
      compact ? "p-3" : "p-3.5",
      active ? FOLDER_CARD_STATE.active : FOLDER_CARD_STATE.idle,
    )}
  >
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-solid shadow-xs",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border/80 bg-background text-foreground dark:border-white/10 dark:bg-card",
      )}
    >
      <Folder aria-hidden="true" className="size-4" />
    </span>
    <div className="min-w-0 flex-1">
      <p className="m-0 truncate text-xs font-semibold text-foreground">{folder.name}</p>
      <p className="m-0 mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.folderCount(folder.count)}
      </p>
    </div>
  </button>
);

interface FolderCardsProps {
  folders: FolderSummary[];
  activeFolder: string | null;
  compact: boolean;
  labels: FileManagerBlockLabels;
  onSelectFolder: (name: string | null) => void;
}

export const FolderCards = ({
  folders,
  activeFolder,
  compact,
  labels,
  onSelectFolder,
}: FolderCardsProps) => {
  if (folders.length === 0) return null;
  return (
    <div data-slot="file-manager-folders" className="grid grid-cols-1 gap-2.5 @xl:grid-cols-3">
      {folders.map((folder) => {
        const active = activeFolder === folder.name;
        return (
          <FolderCardItem
            key={folder.name}
            folder={folder}
            active={active}
            compact={compact}
            labels={labels}
            onSelect={() => onSelectFolder(active ? null : folder.name)}
          />
        );
      })}
    </div>
  );
};

const FileRowItem = ({
  file,
  checked,
  compact,
  view,
  onToggle,
}: {
  file: FileManagerBlockItem;
  checked: boolean;
  compact: boolean;
  view: FileRowView;
  onToggle: (id: string) => void;
}) => (
  <label
    data-slot="file-manager-row"
    className={cn(
      "flex cursor-pointer items-center gap-3 border-b border-solid border-border/70 px-3.5 text-xs transition-colors last:border-b-0 dark:border-white/10",
      compact ? "py-2" : "py-2.5",
      checked ? "bg-signal/8 dark:bg-signal/14" : "hover:bg-accent/45",
    )}
  >
    <input
      type="checkbox"
      aria-label={view.labels.selectFile(file.name)}
      checked={checked}
      onChange={() => onToggle(file.id)}
      className="size-4 cursor-pointer accent-signal outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    />
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-solid border-border/80 bg-secondary/50 dark:border-white/10 dark:bg-white/[0.04]">
      {renderFileIcon(file.name)}
    </span>
    <span className="min-w-0 flex-1 truncate font-medium text-foreground">{file.name}</span>
    <span className="hidden rounded-full border border-solid border-border/75 bg-secondary/50 px-2 py-0.5 text-[11px] text-muted-foreground sm:inline dark:border-white/10">
      {file.folder}
    </span>
    <span className="w-14 text-right font-mono text-muted-foreground tabular-nums">
      {file.size === undefined ? "—" : view.formatSize(file.size)}
    </span>
    <span className="w-16 text-right text-muted-foreground">
      {file.updatedAt === undefined ? "—" : view.formatDate(file.updatedAt)}
    </span>
  </label>
);

const FileRowsEmpty = ({
  activeFolder,
  labels,
  onClearFolder,
}: {
  activeFolder: string | null;
  labels: FileManagerBlockLabels;
  onClearFolder: () => void;
}) => (
  <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
    <p className="m-0 text-xs text-muted-foreground">{labels.emptyView}</p>
    {activeFolder && (
      <button
        type="button"
        onClick={onClearFolder}
        className="cursor-pointer rounded-full border border-solid border-border/80 bg-secondary/70 px-3 py-1 font-sans text-xs font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-white/10"
      >
        {labels.showAll}
      </button>
    )}
  </div>
);

interface FileRowsProps {
  files: FileManagerBlockItem[];
  selectedIds: string[];
  activeFolder: string | null;
  compact: boolean;
  view: FileRowView;
  onToggle: (id: string) => void;
  onClearFolder: () => void;
}

export const FileRows = ({
  files,
  selectedIds,
  activeFolder,
  compact,
  view,
  onToggle,
  onClearFolder,
}: FileRowsProps) => (
  <div
    data-slot="file-manager-list"
    className="overflow-hidden rounded-2xl border border-solid border-border/80 bg-card dark:border-white/10"
  >
    <div className="flex items-center gap-3 border-b border-solid border-border/80 bg-secondary/40 px-3.5 py-2 text-[11px] font-medium text-muted-foreground dark:border-white/10 dark:bg-white/[0.03]">
      <span className="size-4 shrink-0" aria-hidden="true" />
      <span className="flex-1">{view.labels.columnName}</span>
      <span className="hidden sm:inline">{view.labels.columnFolder}</span>
      <span className="w-14 text-right">{view.labels.columnSize}</span>
      <span className="w-16 text-right">{view.labels.columnUpdatedAt}</span>
    </div>
    {files.length === 0 ? (
      <FileRowsEmpty
        activeFolder={activeFolder}
        labels={view.labels}
        onClearFolder={onClearFolder}
      />
    ) : (
      files.map((file) => (
        <FileRowItem
          key={file.id}
          file={file}
          checked={selectedIds.includes(file.id)}
          compact={compact}
          view={view}
          onToggle={onToggle}
        />
      ))
    )}
  </div>
);
