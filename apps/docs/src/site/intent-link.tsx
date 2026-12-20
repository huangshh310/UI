"use client";

/**
 * 意图预取链接：不随进入视口批量预取，只在指针悬停、触摸或键盘聚焦时预取目标路由。
 * 侧栏与目录同屏有数十个详情页链接，视口预取会同时下载全部详情页负载并阻塞当前页交互。
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

type IntentLinkProps = Omit<ComponentProps<typeof Link>, "href" | "prefetch"> & { href: string };

export const IntentLink = ({ href, ...props }: IntentLinkProps) => {
  const router = useRouter();
  const prefetch = () => router.prefetch(href);
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onPointerEnter={prefetch}
      onFocus={prefetch}
      onTouchStart={prefetch}
    />
  );
};
