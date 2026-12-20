"use client";

/**
 * FileManagerBlock：由 AnimatedFileUpload 与 SelectionBasket 组合的文件资产管理区块。
 * 文件数据由使用者提供（data，可经 adapter 转换）；上传与删除只通过回调交给使用者，组件不改写数据。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { Trash2 } from "lucide-react";
import { useId, useMemo } from "react";
import { AnimatedFileUpload } from "../animated-file-upload/index.js";
import { SelectionBasket } from "../selection-basket/index.js";
import {
  buildFolderSummaries,
  DEFAULT_FILE_MANAGER_BLOCK_LABELS,
  formatFileDate,
  formatFileSize,
  useControllable,
} from "./file-manager-block.model.js";
import type {
  FileManagerBlockBaseProps,
  FileManagerBlockItem,
  FileManagerBlockProps,
} from "./file-manager-block.types.js";
import { FILE_MANAGER_CONTAINER_STYLES } from "./file-manager-block.variants.js";
import { FileRows, FolderCards, UploadHeader, type FileRowView } from "./file-manager-parts.js";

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
