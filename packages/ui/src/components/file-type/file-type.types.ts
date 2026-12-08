/**
 * FileType 的组件类型定义；核心类型（FileTypeName/FileTypeCategory）由共享数据模块定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { FileTypeName } from "./file-type.data.js";
import type { VariantProps } from "class-variance-authority";
import type { fileTypeVariants } from "./file-type.variants.js";

export type { FileTypeCategory, FileTypeExtensionName, FileTypeName } from "./file-type.data.js";

export type FileTypeVariant = "outline" | "solid" | "light" | "mono";
export type FileTypeSize = VariantProps<typeof fileTypeVariants>["size"];

export interface FileTypeProps extends Omit<ComponentProps<"span">, "children"> {
  /**
   * 扩展名（"pdf"、".docx"）、家族（"image"、"folder"）或 "empty"。
   * 未知扩展名渲染为带自身标签的中性文件；
   * 用 getFileType 解析文件名或 MIME 类型。
   */
  type?: FileTypeName | (string & {});
  /** mono 用主题灰替代每个类型自己的颜色 */
  variant?: FileTypeVariant;
  /** 预设盒体尺寸；className 里的 Tailwind size-* 类可覆盖 */
  size?: FileTypeSize;
  /** 替换扩展名标签，用于版本标记或文档编号 */
  label?: ReactNode;
  /** 显示家族字形而不是标签；家族类型或无标签类型本就显示字形 */
  glyph?: boolean;
  /** 在页面上绘制自定义图标（取代字形与标签）：加密锁、链接等 */
  icon?: ReactNode;
  /**
   * 标签徽章的类名，最后合并，可替换背景、圆角、内边距、字体与位置。
   * 文字是徽章的子元素，用 *:text-* 换色。
   */
  labelClassName?: string;
}
