import type { ComponentProps, ReactNode } from "react";

export type DropzoneSurface = "clean" | "classic";

export type DropzoneItemStatus = "ready" | "uploading" | "done" | "error" | "rejected";

export interface DropzoneItem {
  /** 条目唯一标识 */
  id: string;
  /** 文件名（含扩展名） */
  name: string;
  /** 文件大小（字节） */
  size: number;
  /** 当前状态：就绪、上传中、已完成、上传失败、校验拒绝 */
  status: DropzoneItemStatus;
  /** 上传进度（0 ~ 1） */
  progress: number;
  /** 剩余秒数估算（可选，用于上传中行内展示） */
  remainingSeconds?: number | null;
  /** 失败或校验拒绝原因 */
  error?: string;
  /** 关联的原始 File 对象（受控或外部历史数据可省略） */
  file?: File;
}

export interface DropzoneUploadHelpers {
  /** 上报上传进度，取值范围 0 ~ 1 */
  onProgress: (progress: number) => void;
  /** 文件被移除或清空时触发中止 */
  signal: AbortSignal;
}

/** 外部注入的单文件上传器，组件不绑定具体上传协议或后端接口 */
export type DropzoneUploader = (file: File, helpers: DropzoneUploadHelpers) => Promise<void>;

/** 组件内部生成的全部用户可见文案 */
export interface DropzoneLabels {
  /** 区域无障碍名称 */
  title: string;
  /** 拖拽区主提示前半句 */
  dropLead: string;
  /** 拖拽区高亮浏览触发词 */
  browse: string;
  /** 拖拽悬停时的主提示 */
  dropActive: string;
  /** 未传 hint 时的默认副提示（有 accept 时传入扩展名列表） */
  defaultHint: (acceptText: string | null, maxSizeText: string | null) => string;
  /** 上传列表无障碍名称 */
  listAriaLabel: string;
  /** 隐藏文件输入框无障碍名称 */
  inputAriaLabel: string;
  /** 就绪态副文案 */
  statusReady: (sizeText: string) => string;
  /** 上传中副文案 */
  statusUploading: (uploadedText: string, totalText: string, etaText: string) => string;
  /** 刚开始上传尚无速度估算时的剩余时间文本 */
  etaStarting: string;
  /** 接近完成时的剩余时间文本 */
  etaAlmostDone: string;
  /** 剩余秒数文本 */
  etaSeconds: (seconds: number) => string;
  /** 默认上传失败文案 */
  uploadFailed: string;
  /** 超出体积限制的校验错误 */
  tooLargeError: (maxSizeText: string) => string;
  /** 不支持文件类型的校验错误 */
  invalidTypeError: (acceptText: string) => string;
  /** 超出最大数量限制的校验错误 */
  tooManyFilesError: (maxFiles: number) => string;
  /** 重试按钮无障碍名称 */
  retryItem: (name: string) => string;
  /** 移除按钮无障碍名称 */
  removeItem: (name: string) => string;
  /** 底栏空态文案 */
  emptySummary: string;
  /** 底栏上传中汇总 */
  uploadingSummary: (
    active: number,
    total: number,
    uploadedText: string,
    totalText: string,
  ) => string;
  /** 底栏全部完成汇总 */
  allDoneSummary: (count: number) => string;
  /** 底栏部分完成/含异常汇总 */
  partialSummary: (done: number, total: number) => string;
  /** 底栏就绪汇总 */
  readySummary: (count: number) => string;
  /** 清空按钮文案 */
  clear: string;
  /** 读屏状态变更播报 */
  liveStatus: (done: number, failed: number, total: number) => string;
}

export interface DropzoneProps extends Omit<ComponentProps<"article">, "children" | "onChange"> {
  /** 隐藏文件输入框的表单字段名 */
  name?: string;
  /** 允许的扩展名或 MIME 类型列表（如 [".pdf", ".png"]） */
  accept?: string[];
  /** 是否允许多选，默认 true */
  multiple?: boolean;
  /** 单文件最大字节数，默认 25 MB */
  maxSize?: number;
  /** 最多允许的文件总数 */
  maxFiles?: number;
  /** 视觉表面：clean 为单层蓝条紧凑卡片，classic 为双层嵌套托盘与大号文件徽章 */
  surface?: DropzoneSurface;
  /** 拖拽区主提示下的副说明；省略时按 accept 与 maxSize 自动生成 */
  hint?: ReactNode;
  /** 受控文件列表 */
  items?: DropzoneItem[];
  /** 非受控初始文件列表 */
  defaultItems?: DropzoneItem[];
  /** 禁用拖拽、选择与行内操作 */
  disabled?: boolean;
  /** 只读态：可查看已选文件列表，不可新增、重试或删除 */
  readOnly?: boolean;
  /** 表单必填标记 */
  required?: boolean;
  /** 外部表单级校验错误提示 */
  error?: ReactNode;
  /** 单文件上传回调；不传时校验通过的文件进入 ready 状态，不模拟上传 */
  onUpload?: DropzoneUploader;
  /** 文件列表变更回调 */
  onItemsChange?: (items: DropzoneItem[]) => void;
  /** 拖入或选择原生文件时的回调 */
  onFilesDrop?: (files: File[]) => void;
  /** 点击单条重试按钮时的回调（未传 onUpload 且在受控模式下也可单独监听） */
  onRetry?: (item: DropzoneItem) => void;
  /** 点击单条移除按钮时的回调 */
  onRemove?: (item: DropzoneItem) => void;
  /** 点击清空按钮时的回调 */
  onClear?: () => void;
  /** 覆盖字节大小格式化 */
  formatSize?: (bytes: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DropzoneLabels>;
}
