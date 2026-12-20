import type { ContextMenuItemNode } from "@matt-ui/ui";
import {
  ArrowUpDown,
  Copy,
  Download,
  ExternalLink,
  FilePlus2,
  Folder,
  FolderInput,
  Link2,
  Pin,
  Trash2,
  Upload,
} from "lucide-react";

export interface RunFile {
  id: string;
  name: string;
  kind: "pdf" | "code" | "sheet" | "image";
  folder: string;
  sizeKb: number;
  sizeLabel: string;
  ageMinutes: number;
  ageLabel: string;
  pinned: boolean;
}

export const FILE_FOLDER_OPTIONS = [
  { id: "evals", label: "评测集" },
  { id: "agents", label: "智能体" },
  { id: "experiments", label: "实验区" },
  { id: "archive", label: "归档" },
] as const;

export const FILE_FOLDER_LABELS: Record<string, string> = {
  evals: "评测集",
  agents: "智能体",
  experiments: "实验区",
  archive: "归档",
};

export const FILE_SORT_LABELS: Record<string, string> = {
  newest: "最新优先",
  name: "按名称",
  size: "按大小",
};

export const INITIAL_FILES: RunFile[] = [
  {
    id: "weekly-pdf",
    name: "支持工单周报.pdf",
    kind: "pdf",
    folder: "agents",
    sizeKb: 1430,
    sizeLabel: "1.4 MB",
    ageMinutes: 2,
    ageLabel: "2 分钟前",
    pinned: true,
  },
  {
    id: "export-ts",
    name: "export.ts",
    kind: "code",
    folder: "evals",
    sizeKb: 28,
    sizeLabel: "28 KB",
    ageMinutes: 18,
    ageLabel: "18 分钟前",
    pinned: false,
  },
  {
    id: "cost-csv",
    name: "cost-report-w45.csv",
    kind: "sheet",
    folder: "experiments",
    sizeKb: 412,
    sizeLabel: "412 KB",
    ageMinutes: 60,
    ageLabel: "1 小时前",
    pinned: false,
  },
  {
    id: "latency-png",
    name: "latency-by-model.png",
    kind: "image",
    folder: "agents",
    sizeKb: 860,
    sizeLabel: "860 KB",
    ageMinutes: 180,
    ageLabel: "3 小时前",
    pinned: false,
  },
];

const orderFiles = (files: readonly RunFile[], cmp: (a: RunFile, b: RunFile) => number) =>
  Array.prototype.sort.call([...files], cmp) as RunFile[];

export const sortFiles = (files: RunFile[], sortBy: string): RunFile[] =>
  orderFiles(files, (a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (sortBy === "name") return a.name.localeCompare(b.name, "zh-Hans-CN");
    if (sortBy === "size") return b.sizeKb - a.sizeKb;
    return a.ageMinutes - b.ageMinutes;
  });

export interface FileHandlers {
  onStatus: (msg: string) => void;
  onDuplicate: (file: RunFile) => void;
  onMove: (fileId: string, folder: string) => void;
  onTogglePin: (fileId: string, pinned: boolean) => void;
  onDelete: (fileId: string) => void;
  onCreate: () => void;
  onSort: (sort: string) => void;
}

const buildFileMoveSubmenu = (
  file: RunFile,
  onMove: FileHandlers["onMove"],
): ContextMenuItemNode => ({
  id: "move-to",
  label: "移动到",
  icon: <FolderInput className="size-3.5" />,
  children: [
    {
      type: "radio-group",
      id: `ctx-folder-${file.id}`,
      value: file.folder,
      closeOnClick: true,
      onValueChange: (folder) => onMove(file.id, folder),
      items: FILE_FOLDER_OPTIONS.map((opt) => ({
        id: opt.id,
        label: opt.label,
        radioValue: opt.id,
        icon: <Folder className="size-3.5" />,
      })),
    },
  ],
});

export const buildFileItems = (file: RunFile, handlers: FileHandlers): ContextMenuItemNode[] => [
  {
    id: "open",
    label: "打开",
    icon: <ExternalLink className="size-3.5" />,
    shortcut: "⌘O",
    onSelect: () => handlers.onStatus(`已打开「${file.name}」`),
  },
  {
    id: "download",
    label: "下载",
    icon: <Download className="size-3.5" />,
    onSelect: () => handlers.onStatus(`开始下载「${file.name}」`),
  },
  {
    id: "copy-link",
    label: "复制链接",
    icon: <Link2 className="size-3.5" />,
    shortcut: "⌘L",
    onSelect: () => handlers.onStatus(`已复制「${file.name}」直链`),
  },
  {
    id: "duplicate",
    label: "创建副本",
    icon: <Copy className="size-3.5" />,
    shortcut: "⌘D",
    onSelect: () => handlers.onDuplicate(file),
  },
  { type: "separator", id: "sep-1" },
  buildFileMoveSubmenu(file, handlers.onMove),
  {
    type: "checkbox",
    id: `pin-${file.id}`,
    label: "置顶显示",
    icon: <Pin className="size-3.5" />,
    checked: file.pinned,
    keepOpen: true,
    onCheckedChange: (checked) => handlers.onTogglePin(file.id, checked),
  },
  { type: "separator", id: "sep-2" },
  {
    id: "delete",
    label: "删除文件",
    icon: <Trash2 className="size-3.5" />,
    destructive: true,
    onSelect: () => handlers.onDelete(file.id),
  },
];

export const buildSpaceItems = (sortBy: string, handlers: FileHandlers): ContextMenuItemNode[] => [
  {
    id: "new-file",
    label: "新建文件",
    icon: <FilePlus2 className="size-3.5" />,
    shortcut: "⌘N",
    onSelect: handlers.onCreate,
  },
  {
    id: "upload",
    label: "上传文件…",
    icon: <Upload className="size-3.5" />,
    onSelect: () => handlers.onStatus("已打开本地文件选择器"),
  },
  { type: "separator", id: "space-sep" },
  {
    id: "sort-by",
    label: "排序方式",
    icon: <ArrowUpDown className="size-3.5" />,
    children: [
      {
        type: "radio-group",
        id: "space-sort",
        value: sortBy,
        closeOnClick: true,
        onValueChange: handlers.onSort,
        items: Object.entries(FILE_SORT_LABELS).map(([key, label]) => ({
          id: key,
          label,
          radioValue: key,
        })),
      },
    ],
  },
];
