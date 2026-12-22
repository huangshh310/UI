// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * FileManagerBlock：由 AnimatedFileUpload 与 SelectionBasket 组合的文件资产管理区块。
 * 文件数据由使用者提供（data，可经 adapter 转换）；上传与删除只通过回调交给使用者，组件不改写数据。
 */

import {
  AnimatedFileUpload,
  type UploadAdapter,
  type UploadFileItem,
} from "@/components/ui/animated-file-upload";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { SelectionBasket, type SelectionBasketVariant } from "@/components/ui/selection-basket";
import { cn } from "@/lib/utils";
import { FileArchive, FileCode2, FileText, Folder, Trash2, UploadCloud } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const FILE_MANAGER_CONTAINER_STYLES: Record<FileManagerBlockVariant, string> = {
  default: "border-border/80 bg-card shadow-xs dark:border-white/10",
  elevated:
    "border-border/80 bg-card shadow-lg dark:border-white/12 dark:shadow-[0_18px_40px_rgba(0,0,0,0.42)]",
  minimal: "border-border/75 bg-secondary/25 shadow-none dark:border-white/10 dark:bg-card/80",
};

export const FOLDER_CARD_BASE =
  "flex cursor-pointer items-center gap-3 rounded-2xl border border-solid text-left transition-[border-color,background-color,box-shadow] duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

export const FOLDER_CARD_STATE = {
  active: "border-foreground/30 bg-card shadow-xs dark:border-white/25 dark:bg-white/[0.06]",
  idle: "border-border/80 bg-secondary/40 hover:border-foreground/20 hover:bg-secondary/65 dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-white/20",
} as const;
export type FileManagerBlockVariant = "default" | "elevated" | "minimal";

/** 文件条目：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface FileManagerBlockItem {
  /** 稳定标识 */
  id: string;
  /** 文件名 */
  name: string;
  /** 所属目录，用于目录卡筛选 */
  folder: string;
  /** 文件体积（字节） */
  size?: number;
  /** 更新时间 */
  updatedAt?: Date | string | number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface FileManagerBlockLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  /** 标题旁的文件计数 */
  fileCount: (count: number) => string;
  /** 打开上传面板按钮 */
  upload: string;
  /** 收起上传面板按钮 */
  collapseUpload: string;
  /** 目录卡内的文件数 */
  folderCount: (count: number) => string;
  /** 文件列表的表头 */
  columnName: string;
  columnFolder: string;
  columnSize: string;
  columnUpdatedAt: string;
  /** 当前目录筛选下没有文件 */
  emptyView: string;
  /** 清除目录筛选按钮 */
  showAll: string;
  /** 文件勾选框的无障碍名称 */
  selectFile: (name: string) => string;
  /** 批量删除按钮 */
  delete: string;
}

export interface FileManagerBlockBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  /** 区块主标题，默认取 labels.title */
  title?: ReactNode;
  /** 区块副标题说明 */
  description?: ReactNode;
  /** 外框视觉风格：标准发丝描边、浮层阴影或极简低噪 */
  variant?: FileManagerBlockVariant;
  /** 底部 SelectionBasket 浮舱样式 */
  basketVariant?: SelectionBasketVariant;
  /** 紧凑密度模式 */
  compact?: boolean;
  /** 受控的已选文件 id */
  selectedIds?: string[];
  /** 非受控的初始已选文件 id */
  defaultSelectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  /** 受控的当前目录筛选；null 表示全部 */
  activeFolder?: string | null;
  /** 非受控的初始目录筛选 */
  defaultActiveFolder?: string | null;
  onActiveFolderChange?: (folder: string | null) => void;
  /** 受控的上传面板展开状态 */
  uploadOpen?: boolean;
  /** 非受控的初始上传面板展开状态 */
  defaultUploadOpen?: boolean;
  onUploadOpenChange?: (open: boolean) => void;
  /** 上传面板允许保留的最大文件数 */
  maxUploadFiles?: number;
  /** 上传适配器，透传给内置的 AnimatedFileUpload */
  uploadAdapter?: UploadAdapter;
  /** 上传面板内文件列表变化时调用；提供时渲染上传入口，由使用者把上传结果并入 data */
  onUploadFilesChange?: (files: UploadFileItem[]) => void;
  /** 批量删除时调用，参数为删除的文件 id；未提供时不渲染删除按钮 */
  onDeleteFiles?: (ids: string[]) => void;
  /** 覆盖体积格式化 */
  formatSize?: (bytes: number) => string;
  /** 覆盖更新时间格式化 */
  formatDate?: (value: Date | string | number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<FileManagerBlockLabels>;
}

export type FileManagerBlockProps<TSource = FileManagerBlockItem[]> = FileManagerBlockBaseProps &
  DataSourceProps<FileManagerBlockItem[], TSource>;
export const DEFAULT_FILE_MANAGER_BLOCK_LABELS: FileManagerBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无文件",
  title: "文件资产",
  fileCount: (count) => `${count} 项`,
  upload: "上传文件",
  collapseUpload: "收起上传",
  folderCount: (count) => `${count} 个文件`,
  columnName: "文件名称",
  columnFolder: "所属目录",
  columnSize: "体积",
  columnUpdatedAt: "更新时间",
  emptyView: "当前视图下暂无文件资产",
  showAll: "显示全部文件",
  selectFile: (name) => `选择 ${name}`,
  delete: "删除",
};

const SIZE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

/** 默认体积格式：按 1024 进位，使用运行环境的数字格式 */
export const formatFileSize = (bytes: number): string => {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < SIZE_UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 || value >= 10 ? 0 : 1;
  return `${value.toLocaleString(undefined, { maximumFractionDigits: digits })} ${SIZE_UNITS[unit]}`;
};

/** 默认时间格式：字符串原样展示，日期与时间戳使用运行环境的日期格式 */
export const formatFileDate = (value: Date | string | number): string =>
  typeof value === "string"
    ? value
    : new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });

interface FolderSummary {
  name: string;
  count: number;
}

const buildFolderSummaries = (files: FileManagerBlockItem[]): FolderSummary[] => {
  const counts = new Map<string, number>();
  for (const file of files) counts.set(file.folder, (counts.get(file.folder) ?? 0) + 1);
  return Array.from(counts, ([name, count]) => ({ name, count }));
};

/** 受控与非受控通用状态：value 不为 undefined 时以其为准（null 也是受控值），变更始终回调 */
const useControllable = <T,>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
) => {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value === undefined ? inner : value, set] as const;
};
/** 文件行展示所需的格式化与文案 */
interface FileRowView {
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

const UploadHeader = ({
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

const FolderCards = ({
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

const FileRows = ({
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
const NO_FILES: FileManagerBlockItem[] = [];
const NO_IDS: string[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: FileManagerBlockProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    description: _description,
    variant: _variant,
    basketVariant: _basketVariant,
    compact: _compact,
    selectedIds: _selectedIds,
    defaultSelectedIds: _defaultSelectedIds,
    onSelectedIdsChange: _onSelectedIdsChange,
    activeFolder: _activeFolder,
    defaultActiveFolder: _defaultActiveFolder,
    onActiveFolderChange: _onActiveFolderChange,
    uploadOpen: _uploadOpen,
    defaultUploadOpen: _defaultUploadOpen,
    onUploadOpenChange: _onUploadOpenChange,
    maxUploadFiles: _maxUploadFiles,
    uploadAdapter: _uploadAdapter,
    onUploadFilesChange: _onUploadFilesChange,
    onDeleteFiles: _onDeleteFiles,
    formatSize: _formatSize,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const useFileView = ({
  labels,
  formatSize,
  formatDate,
}: FileManagerBlockBaseProps): FileRowView => {
  const merged = useMemo(() => ({ ...DEFAULT_FILE_MANAGER_BLOCK_LABELS, ...labels }), [labels]);
  return {
    labels: merged,
    formatSize: formatSize ?? formatFileSize,
    formatDate: formatDate ?? formatFileDate,
  };
};

const useFileSelection = (props: FileManagerBlockBaseProps, files: FileManagerBlockItem[]) => {
  const [selected, setSelected] = useControllable(
    props.selectedIds,
    props.defaultSelectedIds ?? NO_IDS,
    props.onSelectedIdsChange,
  );
  const [activeFolder, setActiveFolder] = useControllable(
    props.activeFolder,
    props.defaultActiveFolder ?? null,
    props.onActiveFolderChange,
  );
  const visibleFiles = activeFolder ? files.filter((f) => f.folder === activeFolder) : files;
  const visibleIds = new Set(visibleFiles.map((f) => f.id));
  const visibleSelected = selected.filter((id) => visibleIds.has(id));

  const selectFolder = (next: string | null) => {
    setActiveFolder(next);
    const allowed = new Set(files.filter((f) => !next || f.folder === next).map((f) => f.id));
    const kept = selected.filter((id) => allowed.has(id));
    if (kept.length !== selected.length) setSelected(kept);
  };
  const toggle = (id: string) =>
    setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const deleteSelected = () => {
    const removed = visibleSelected;
    setSelected(selected.filter((id) => !removed.includes(id)));
    props.onDeleteFiles?.(removed);
  };
  return {
    visibleFiles,
    visibleSelected,
    activeFolder,
    selectFolder,
    toggle,
    setSelected,
    deleteSelected,
  };
};

type Selection = ReturnType<typeof useFileSelection>;

interface FileListRegionProps {
  props: FileManagerBlockBaseProps;
  files: FileManagerBlockItem[];
  selection: Selection;
  view: FileRowView;
}

const FileListContent = ({ props, files, selection, view }: FileListRegionProps) => {
  const compact = props.compact ?? false;
  const folders = useMemo(() => buildFolderSummaries(files), [files]);
  const actions = props.onDeleteFiles
    ? [
        {
          id: "delete",
          label: view.labels.delete,
          tone: "destructive" as const,
          icon: <Trash2 className="size-3.5" />,
          onClick: selection.deleteSelected,
        },
      ]
    : [];
  return (
    <>
      <FolderCards
        folders={folders}
        activeFolder={selection.activeFolder}
        compact={compact}
        labels={view.labels}
        onSelectFolder={selection.selectFolder}
      />
      <FileRows
        files={selection.visibleFiles}
        selectedIds={selection.visibleSelected}
        activeFolder={selection.activeFolder}
        compact={compact}
        view={view}
        onToggle={selection.toggle}
        onClearFolder={() => selection.selectFolder(null)}
      />
      <div data-slot="file-manager-basket" className="flex justify-center">
        <SelectionBasket
          count={selection.visibleSelected.length}
          totalCount={selection.visibleFiles.length}
          variant={props.basketVariant ?? "default"}
          floating={false}
          onSelectAll={() => selection.setSelected(selection.visibleFiles.map((f) => f.id))}
          onClear={() => selection.setSelected([])}
          actions={actions}
        />
      </div>
    </>
  );
};

const useUploadOpen = (props: FileManagerBlockBaseProps) => {
  const [open, setOpen] = useControllable(
    props.uploadOpen,
    props.defaultUploadOpen ?? false,
    props.onUploadOpenChange,
  );
  return { open, toggle: () => setOpen(!open) };
};

const FileManagerBody = ({
  props,
  status,
  files,
  selection,
  view,
  uploadOpen,
  compact,
}: FileListRegionProps & {
  status: ReturnType<typeof resolveDataStatus>;
  uploadOpen: boolean;
  compact: boolean;
}) => (
  <>
    {props.onUploadFilesChange && uploadOpen && (
      <AnimatedFileUpload
        compact={compact}
        maxFiles={props.maxUploadFiles ?? 4}
        uploadAdapter={props.uploadAdapter}
        onFilesChange={props.onUploadFilesChange}
      />
    )}
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={4}
    >
      <FileListContent props={props} files={files} selection={selection} view={view} />
    </DataState>
  </>
);

export function FileManagerBlock<TSource = FileManagerBlockItem[]>(
  props: FileManagerBlockProps<TSource>,
) {
  const files = useAdaptedData(props) ?? NO_FILES;
  const status = resolveDataStatus(props.status, files.length === 0);
  const view = useFileView(props);
  const selection = useFileSelection(props, files);
  const upload = useUploadOpen(props);
  const titleId = useId();
  const variant = props.variant ?? "default";
  const compact = props.compact ?? false;

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="file-manager-block"
      data-variant={variant}
      data-status={status}
      className={cn(
        "@container flex w-full max-w-4xl flex-col rounded-[24px] border border-solid",
        compact ? "gap-3.5 p-4 sm:p-5" : "gap-4 p-5 sm:p-6",
        FILE_MANAGER_CONTAINER_STYLES[variant],
        props.className,
      )}
      {...nativeDivProps(props)}
    >
      <UploadHeader
        titleId={titleId}
        title={props.title ?? view.labels.title}
        description={props.description}
        fileCount={status === "success" ? files.length : null}
        open={upload.open}
        labels={view.labels}
        onToggle={props.onUploadFilesChange ? upload.toggle : undefined}
      />
      <FileManagerBody
        props={props}
        status={status}
        files={files}
        selection={selection}
        view={view}
        uploadOpen={upload.open}
        compact={compact}
      />
    </article>
  );
}
