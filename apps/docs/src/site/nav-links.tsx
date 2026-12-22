"use client";

/**
 * 顶部导航链接：点击后第 1 帧渲染期直接派生乐观高亮，无需副作用重置。
 */
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SECTION_META, slugKind } from "@/registry/helpers";
import { NAV_LINKS } from "./constants";
import { IntentLink } from "./intent-link";

const isActive = (pathname: string, href: string) => {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "components" && segments[1]) {
    return SECTION_META[slugKind(segments[1])].href === href;
  }
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
};

export const NavLinks = () => {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ fromPath: string; href: string } | null>(null);
  const effectivePath = pending && pending.fromPath === pathname ? pending.href : pathname;

  return (
    <nav
      aria-label="主导航"
      className="pointer-events-auto flex h-10 items-center gap-0.5 rounded-full bg-(--site-surface)/92 p-1 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08),0_2px_10px_rgba(0,0,0,0.05)] backdrop-blur-xl sm:h-11 dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12),0_4px_16px_rgba(0,0,0,0.4)]"
    >
      {NAV_LINKS.map(({ href, label }) => (
        <IntentLink
          key={href}
          href={href}
          onClick={() => {
            if (!isActive(pathname, href)) setPending({ fromPath: pathname, href });
          }}
          aria-current={isActive(effectivePath, href) ? "page" : undefined}
          className="rounded-full px-2 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3.5 sm:py-1.5 sm:text-sm aria-[current=page]:bg-secondary aria-[current=page]:text-foreground"
        >
          {label}
        </IntentLink>
      ))}
    </nav>
  );
};
