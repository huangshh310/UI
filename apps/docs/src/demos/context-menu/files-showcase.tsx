"use client";

import { ContextMenu, type MenuSurface } from "@matt-ui/ui";
import { FileCode2, FileImage, FileSpreadsheet, FileText, Pin } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import {
  buildFileItems,
  buildSpaceItems,
  FILE_FOLDER_LABELS,
  FILE_SORT_LABELS,
  INITIAL_FILES,
  sortFiles,
  type FileHandlers,
  type RunFile,
} from "./files-data";

const FILE_ICON_MAP: Record<RunFile["kind"], { icon: ReactNode; boxClass: string }> = {
  pdf: {
    icon: <FileText className="size-4 text-destructive" aria-hidden="true" />,
    boxClass: "bg-destructive/10",
  },
  code: {
    icon: <FileCode2 className="size-4 text-info" aria-hidden="true" />,
    boxClass: "bg-info/10",
  },
  sheet: {
    icon: <FileSpreadsheet className="size-4 text-success" aria-hidden="true" />,
    boxClass: "bg-success/10",
  },
  image: {
    icon: <FileImage className="size-4 text-warning" aria-hidden="true" />,
    boxClass: "bg-warning/10",
  },
};

const FileRow = ({ file }: { file: RunFile }) => {
  const visual = FILE_ICON_MAP[file.kind];
  return (
    <div
      data-file-id={file.id}
      className="flex cursor-context-menu items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-muted/40"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg ${visual.boxClass}`}
        >
          {visual.icon}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-medium text-foreground">{file.name}</span>
            {file.pinned && (
              <Pin className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {FILE_FOLDER_LABELS[file.folder]} · {file.ageLabel}
          </p>
        </div>
      </div>
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{file.sizeLabel}</span>
    </div>
  );
};

const createNoteFile = (count: number): RunFile => ({
  id: `notes-${Date.now()}`,
  name: `运行笔记-${count + 1}.ts`,
  kind: "code",
  folder: "experiments",
  sizeKb: 4,
  sizeLabel: "4 KB",
  ageMinutes: 0,
  ageLabel: "刚刚",
  pinned: false,
});

const useFilesState = () => {
  const [files, setFiles] = useState<RunFile[]>(INITIAL_FILES);
  const [sortBy, setSortBy] = useState("newest");
  const [status, setStatus] = useState("右键任意文件行或下方空白区触发上下文菜单");

  const handlers: FileHandlers = {
    onStatus: setStatus,
    onDuplicate: (file) => {
      const copy: RunFile = {
        ...file,
        id: `${file.id}-${Date.now()}`,
        name: `副本-${file.name}`,
        pinned: false,
      };
      setFiles((prev) => [copy, ...prev]);
      setStatus(`已创建副本「${copy.name}」`);
    },
    onMove: (fileId, folder) => {
      setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, folder } : f)));
      setStatus(`已移动到「${FILE_FOLDER_LABELS[folder]}」`);
    },
    onTogglePin: (fileId, pinned) => {
      setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, pinned } : f)));
      setStatus(pinned ? "已置顶文件" : "已取消置顶");
    },
    onDelete: (fileId) => {
      const found = files.find((f) => f.id === fileId);
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
      setStatus(found ? `已删除「${found.name}」` : "已删除文件");
    },
    onCreate: () => {
      const next = createNoteFile(files.length);
      setFiles((prev) => [next, ...prev]);
      setStatus(`已新建「${next.name}」`);
    },
    onSort: (nextSort) => {
      setSortBy(nextSort);
      setStatus(`列表排序已切换为「${FILE_SORT_LABELS[nextSort]}」`);
    },
  };

  return { files, sortBy, status, setFiles, setStatus, handlers };
};

const FilesFooter = ({
  status,
  canReset,
  onReset,
}: {
  status: string;
  canReset: boolean;
  onReset: () => void;
}) => (
  <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
    <span className="min-w-0 truncate">{status}</span>
    {canReset && (
      <button
        type="button"
        onClick={onReset}
        className="shrink-0 cursor-pointer font-medium text-foreground underline-offset-2 hover:underline"
      >
        重置
      </button>
    )}
  </div>
);

export function FilesContextShowcase({ surface }: { surface: MenuSurface }) {
  const { files, sortBy, status, setFiles, setStatus, handlers } = useFilesState();
  const sortedFiles = useMemo(() => sortFiles(files, sortBy), [files, sortBy]);
  const resolveFile = (target: HTMLElement | null): RunFile | undefined => {
    const fileId = target?.closest<HTMLElement>("[data-file-id]")?.dataset.fileId;
    return fileId ? files.find((f) => f.id === fileId) : undefined;
  };

  return (
    <div
      data-demo-surface={surface}
      className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/70 px-4 py-2.5">
        <span className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
          运行文件
        </span>
        <span className="text-xs text-muted-foreground">排序：{FILE_SORT_LABELS[sortBy]}</span>
      </div>
      <ContextMenu
        surface={surface}
        title={(target) => resolveFile(target)?.name ?? "工作空间"}
        items={(target) => {
          const hit = resolveFile(target);
          return hit ? buildFileItems(hit, handlers) : buildSpaceItems(sortBy, handlers);
        }}
      >
        <div className="divide-y divide-border/60">
          {sortedFiles.map((file) => (
            <FileRow key={file.id} file={file} />
          ))}
        </div>
        <div
          data-space-area="true"
          className="flex min-h-14 cursor-context-menu items-center justify-center border-t border-dashed border-border/70 px-4 py-3 text-xs text-muted-foreground"
        >
          在此空白处右键可新建文件或切换排序
        </div>
      </ContextMenu>
      <FilesFooter
        status={status}
        canReset={files.length !== INITIAL_FILES.length}
        onReset={() => {
          setFiles(INITIAL_FILES);
          setStatus("已重置文件列表");
        }}
      />
    </div>
  );
}
