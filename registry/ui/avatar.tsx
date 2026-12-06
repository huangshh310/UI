// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/** Avatar：用户或实体头像，图片不可用时回退到姓名缩写。 */

import { cn } from "@/lib/utils";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cva } from "class-variance-authority";
import { type ReactNode } from "react";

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
export interface AvatarProps {
  name: string;
  src?: string;
  alt?: string;
  fallback?: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}
const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export const Avatar = ({ name, src, alt, fallback, size = "md", className }: AvatarProps) => (
  <BaseAvatar.Root data-slot="avatar" className={cn(avatarVariants({ size }), className)}>
    {src && <BaseAvatar.Image src={src} alt={alt ?? name} className="size-full object-cover" />}
    <BaseAvatar.Fallback className="inline-flex size-full items-center justify-center">
      {fallback ?? initials(name)}
    </BaseAvatar.Fallback>
  </BaseAvatar.Root>
);
