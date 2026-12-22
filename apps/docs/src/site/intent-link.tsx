"use client";

/**
 * 意图预取链接：禁用视口批量自动预取，仅在指针悬停、触摸或键盘聚焦时按需预取内部页面路由。
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

type IntentLinkProps = Omit<ComponentProps<typeof Link>, "href" | "prefetch"> & { href: string };

const canPrefetch = (href: string): boolean =>
  href.startsWith("/") && !href.endsWith(".txt") && !href.endsWith(".json");

export const IntentLink = ({
  href,
  onPointerEnter,
  onFocus,
  onTouchStart,
  ...props
}: IntentLinkProps) => {
  const router = useRouter();
  const prefetch = () => {
    if (canPrefetch(href)) router.prefetch(href);
  };

  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onPointerEnter={(event) => {
        prefetch();
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        prefetch();
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        prefetch();
        onTouchStart?.(event);
      }}
    />
  );
};
