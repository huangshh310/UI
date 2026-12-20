import type { MenuItemNode } from "@matt-ui/ui";
import { Bell, Copy, Folder, FolderInput, Link2, RotateCw, Trash2 } from "lucide-react";

export interface RunRecord {
  id: string;
  name: string;
  folder: string;
  ageMinutes: number;
  ageLabel: string;
  durationSeconds: number;
  durationLabel: string;
  notify: boolean;
  tone: "success" | "primary" | "muted";
}

export const FOLDER_OPTIONS = [
  { id: "evals", label: "评测集" },
  { id: "agents", label: "智能体" },
  { id: "experiments", label: "实验区" },
  { id: "archive", label: "归档" },
] as const;

export const FOLDER_LABELS: Record<string, string> = {
  evals: "评测集",
  agents: "智能体",
  experiments: "实验区",
  archive: "归档",
};

export const SORT_LABELS: Record<string, string> = {
  newest: "最新",
  oldest: "最早",
  longest: "耗时最长",
  name: "按名称",
};

export const INITIAL_RUNS: RunRecord[] = [
  {
    id: "nightly",
    name: "夜间评测",
    folder: "agents",
    ageMinutes: 2,
    ageLabel: "2 分钟前",
    durationSeconds: 48,
    durationLabel: "48 秒",
    notify: true,
    tone: "success",
  },
  {
    id: "docs-sync",
    name: "文档同步",
    folder: "evals",
    ageMinutes: 14,
    ageLabel: "14 分钟前",
    durationSeconds: 12,
    durationLabel: "12 秒",
    notify: false,
    tone: "primary",
  },
  {
    id: "release-notes",
    name: "发布日志",
    folder: "experiments",
    ageMinutes: 60,
    ageLabel: "1 小时前",
    durationSeconds: 65,
    durationLabel: "1 分 05 秒",
    notify: false,
    tone: "muted",
  },
];

const orderRuns = (runs: readonly RunRecord[], cmp: (a: RunRecord, b: RunRecord) => number) =>
  Array.prototype.sort.call([...runs], cmp) as RunRecord[];

export const sortRuns = (runs: RunRecord[], sortBy: string): RunRecord[] => {
  if (sortBy === "oldest") return orderRuns(runs, (a, b) => b.ageMinutes - a.ageMinutes);
  if (sortBy === "longest") return orderRuns(runs, (a, b) => b.durationSeconds - a.durationSeconds);
  if (sortBy === "name")
    return orderRuns(runs, (a, b) => a.name.localeCompare(b.name, "zh-Hans-CN"));
  return orderRuns(runs, (a, b) => a.ageMinutes - b.ageMinutes);
};

export interface RunRowHandlers {
  onAction: (message: string) => void;
  onDuplicate: (run: RunRecord) => void;
  onMove: (runId: string, folder: string) => void;
  onToggleNotify: (runId: string, next: boolean) => void;
  onDelete: (runId: string) => void;
}

const buildMoveSubmenu = (run: RunRecord, onMove: RunRowHandlers["onMove"]): MenuItemNode => ({
  id: "move-to",
  label: "移动到",
  icon: <FolderInput className="size-3.5" />,
  children: [
    {
      type: "radio-group",
      id: `folder-${run.id}`,
      value: run.folder,
      closeOnClick: true,
      onValueChange: (folder) => onMove(run.id, folder),
      items: FOLDER_OPTIONS.map((opt) => ({
        id: opt.id,
        label: opt.label,
        radioValue: opt.id,
        icon: <Folder className="size-3.5" />,
      })),
    },
  ],
});

export const buildRunRowItems = (run: RunRecord, handlers: RunRowHandlers): MenuItemNode[] => [
  {
    id: "rerun",
    label: "重新运行",
    icon: <RotateCw className="size-3.5" />,
    shortcut: "⌘R",
    onSelect: () => handlers.onAction(`已重新触发「${run.name}」`),
  },
  {
    id: "duplicate",
    label: "复制一份",
    icon: <Copy className="size-3.5" />,
    shortcut: "⌘D",
    onSelect: () => handlers.onDuplicate(run),
  },
  {
    id: "copy-link",
    label: "复制链接",
    icon: <Link2 className="size-3.5" />,
    shortcut: "⌘L",
    onSelect: () => handlers.onAction(`已复制「${run.name}」分享链接`),
  },
  { type: "separator", id: "sep-1" },
  buildMoveSubmenu(run, handlers.onMove),
  {
    type: "checkbox",
    id: `notify-${run.id}`,
    label: "完成后通知",
    icon: <Bell className="size-3.5" />,
    checked: run.notify,
    keepOpen: true,
    onCheckedChange: (checked) => handlers.onToggleNotify(run.id, checked),
  },
  { type: "separator", id: "sep-2" },
  {
    id: "delete",
    label: "删除运行",
    icon: <Trash2 className="size-3.5" />,
    destructive: true,
    onSelect: () => handlers.onDelete(run.id),
  },
];
