// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Avatar：用户或实体头像，图片不可用时回退到姓名缩写。 */

import { cn } from "@/lib/utils";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cva } from "class-variance-authority";
import { type ComponentProps, type ReactNode } from "react";

export const avatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-solid border-border/70 bg-secondary font-semibold text-secondary-foreground",
  {
    variants: {
      size: {
        sm: "size-8 text-xs",
        md: "size-10 text-sm",
        lg: "size-12 text-base",
      },
    },
    defaultVariants: { size: "md" },
  },
);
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
const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export const Avatar = ({
  name,
  src,
  alt,
  fallback,
  size = "md",
  className,
  ...props
}: AvatarProps) => (
  <BaseAvatar.Root
    data-slot="avatar"
    data-size={size}
    className={cn(avatarVariants({ size }), className)}
    {...props}
  >
    {src && (
      <BaseAvatar.Image
        data-slot="avatar-image"
        src={src}
        alt={alt ?? name}
        className="size-full object-cover"
      />
    )}
    <BaseAvatar.Fallback
      data-slot="avatar-fallback"
      className="inline-flex size-full items-center justify-center"
    >
      {fallback ?? initials(name)}
    </BaseAvatar.Fallback>
  </BaseAvatar.Root>
);
