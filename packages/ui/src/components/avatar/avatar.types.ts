/** Avatar 的类型定义。 */
import type { ComponentProps, ReactNode } from "react";

/** 头像尺寸 */
export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps extends Omit<ComponentProps<"span">, "children"> {
  /** 姓名：作为图片默认替代文本，并生成默认缩写 */
  name: string;
  /** 头像图片地址 */
  src?: string;
  /** 图片替代文本，默认使用 name */
  alt?: string;
  /** 图片不可用时的回退内容，默认为姓名缩写 */
  fallback?: ReactNode;
  size?: AvatarSize;
}
