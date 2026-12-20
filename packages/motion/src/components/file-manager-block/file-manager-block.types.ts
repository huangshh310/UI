/**
 * FileManagerBlock 的类型定义。
 */
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";
import type { UploadAdapter, UploadFileItem } from "../animated-file-upload/index.js";
import type { SelectionBasketVariant } from "../selection-basket/index.js";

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
