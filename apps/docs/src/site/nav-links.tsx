"use client";

/**
 * 顶部导航链接：居中悬浮毛玻璃胶囊，当前页以柔和次级底色轻盈高亮。
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SECTION_META, slugKind } from "@/registry/helpers";
import { NAV_LINKS } from "./constants";

/** 详情页按实际资产层级反推顶栏高亮入口，其余按路径前缀匹配 */
const isActive = (pathname: string, href: string) => {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "components" && segments[1]) {
    return SECTION_META[slugKind(segments[1])].href === href;
  }
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
};

export const NavLinks = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="主导航"
      className="pointer-events-auto flex h-10 items-center gap-0.5 rounded-full bg-(--site-surface)/92 p-1 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08),0_2px_10px_rgba(0,0,0,0.05)] backdrop-blur-xl sm:h-11 dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12),0_4px_16px_rgba(0,0,0,0.4)]"
    >
      {NAV_LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(pathname, href) ? "page" : undefined}
          className="rounded-full px-2 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3.5 sm:py-1.5 sm:text-sm aria-[current=page]:bg-secondary aria-[current=page]:text-foreground"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
};
