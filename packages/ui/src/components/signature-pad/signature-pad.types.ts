/**
 * SignaturePad 的类型定义：受控笔画 JSON、书写约束与命令式 ref API。
 */
import type { ReactNode, Ref } from "react";

export type SignatureFormat = "svg" | "json" | "png" | "jpeg";

/** 命令式 API：通过 ref 暴露给使用方 */
export interface SignaturePadRef {
  /** 撤销上一笔 */
  undo: () => void;
  /** 重做被撤销的笔画 */
  redo: () => void;
  /** 清空全部笔画 */
  clear: () => void;
  /** 当前是否没有任何笔画 */
  isEmpty: () => boolean;
  canUndo: () => boolean;
  canRedo: () => boolean;
  /** 栅格化导出 dataURL；jpeg 自动铺白底 */
  toDataURL: (format?: "png" | "jpeg", scale?: number) => string;
  /** 矢量导出 SVG 字符串 */
  toSVG: (size?: number) => string;
}

/** SignaturePad 内部生成的读屏文案 */
export interface SignaturePadLabels {
  /** 画布默认无障碍名称 */
  canvas: string;
  /** 画布的操作说明（aria-describedby） */
  description: string;
}

export interface SignaturePadProps {
  /** 受控值：笔画 JSON 字符串（空字符串表示空白） */
  value?: string;
  /** 非受控初始值 */
  defaultValue?: string;
  /** 笔画变化回调（每次笔画结束/撤销/重做/清空） */
  onValueChange?: (json: string) => void;
  /** 单次笔画结束回调 */
  onStrokeEnd?: () => void;
  /** 禁用：变暗且拒绝输入 */
  disabled?: boolean;
  /** 只读：墨色正常但拒绝输入 */
  readOnly?: boolean;
  /** 表单字段名：提供后渲染隐藏 input 同步笔画数据 */
  name?: string;
  /** 隐藏字段格式：svg/json 直写文本，png/jpeg 栅格化 dataURL */
  format?: SignatureFormat;
  /** 笔迹颜色，默认前景色 */
  penColor?: string;
  /** 笔锋最小宽度（快速书写） */
  minWidth?: number;
  /** 笔锋最大宽度（慢速书写） */
  maxWidth?: number;
  /** 仅接受触控笔（pen）输入，抑制手指/鼠标书写 */
  stylusOnly?: boolean;
  /** 右下角操作区（如清除/完成按钮） */
  actions?: ReactNode;
  /** 占位提示文案（空白时居中显示） */
  placeholder?: string;
  /** 容器类名：尺寸由使用方控制 */
  className?: string;
  /** 画布无障碍名称；优先于 labels.canvas */
  "aria-label"?: string;
  /** 覆盖组件内部文案（默认无障碍名称与操作说明） */
  labels?: Partial<SignaturePadLabels>;
  /** 命令式 API 引用 */
  ref?: Ref<SignaturePadRef>;
}
