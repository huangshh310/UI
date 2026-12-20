/**
 * FileManagerBlock 的默认文案、格式化与受控状态工具。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import { useState } from "react";
import type { FileManagerBlockItem, FileManagerBlockLabels } from "./file-manager-block.types.js";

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

export interface FolderSummary {
  name: string;
  count: number;
}

export const buildFolderSummaries = (files: FileManagerBlockItem[]): FolderSummary[] => {
  const counts = new Map<string, number>();
  for (const file of files) counts.set(file.folder, (counts.get(file.folder) ?? 0) + 1);
  return Array.from(counts, ([name, count]) => ({ name, count }));
};

/** 受控与非受控通用状态：value 不为 undefined 时以其为准（null 也是受控值），变更始终回调 */
export const useControllable = <T>(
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
