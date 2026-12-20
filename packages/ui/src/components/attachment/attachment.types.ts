/**
 * Attachment 的公开类型定义。
 * 面向聊天输入托盘、AI 附件回显、液态上传队列与创意工作台样本卡。
 */
import type { ComponentProps } from "react";

export type AttachmentVariant = "artifact" | "glass" | "polaroid";

export type AttachmentSize = "default" | "sm" | "xs";

export type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";

export type AttachmentTrayLayout = "ribbon" | "grid";

/** Attachment 内部生成的用户可见与无障碍文案 */
export interface AttachmentLabels {
  /** 上传进度条的无障碍名称 */
  uploadProgress: string;
  /** 移除附件按钮的默认无障碍名称 */
  remove: string;
  /** 附件托盘的默认无障碍区域名称 */
  tray: string;
}

export interface AttachmentProps extends ComponentProps<"div"> {
  /** 表面材质：雕塑感物理标本卡 / 通透磨砂浮舱 / 拍立得竖版样本卡 */
  variant?: AttachmentVariant;
  /** 尺寸层级：默认大卡 / 紧凑行卡 / 输入框胶囊（polaroid 变体固定竖版比例） */
  size?: AttachmentSize;
  /** 附件生命周期状态：待选虚线槽 / 液态上传中 / 智能解析中 / 异常态 / 已就绪 */
  state?: AttachmentState;
  /** 上传进度（0–100），在 state="uploading" 时驱动全卡液态填充背景 */
  progress?: number;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<AttachmentLabels>;
}

export interface AttachmentMediaProps extends ComponentProps<"div"> {
  /** 关闭默认状态角标（如自定义状态图标时） */
  hideStatusBadge?: boolean;
}

export interface AttachmentBodyProps extends ComponentProps<"div"> {}

export interface AttachmentTitleProps extends ComponentProps<"div"> {
  /** 关闭 uploading / processing 时的自动标题流光效果 */
  disableShimmer?: boolean;
}

export interface AttachmentDescriptionProps extends ComponentProps<"p"> {}

export interface AttachmentActionsProps extends ComponentProps<"div"> {}

export interface AttachmentRemoveProps extends ComponentProps<"button"> {}

export interface AttachmentTriggerProps extends ComponentProps<"button"> {}

export interface AttachmentTrayProps extends ComponentProps<"section"> {
  /** 排列形态：横向滑动托盘（ribbon）或自适应画廊网格（grid） */
  layout?: AttachmentTrayLayout;
  /** 托盘的可访问区域名称 */
  label?: string;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<Pick<AttachmentLabels, "tray">>;
}
