"use client";

/** Avatar：用户或实体头像，图片不可用时回退到姓名缩写。 */
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cn } from "@matt-ui/utils";
import type { AvatarProps } from "./avatar.types.js";
import { avatarVariants } from "./avatar.variants.js";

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
