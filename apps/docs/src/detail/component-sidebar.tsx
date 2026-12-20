"use client";

/**
 * 详情页的侧边导航：独立滚动容器，挂在持久布局中，切换组件时保留滚动位置。
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import { SECTION_META } from "@/registry/helpers";
import type { EntryKind } from "@/registry/registry.types";
import { IntentLink } from "@/site/intent-link";

export interface SidebarGroup {
  id: string;
  label: string;
  items: { slug: string; name: string }[];
}

const SECTION_ORDER: EntryKind[] = ["component", "block", "template"];

const GROUP_TITLE_CLASSES = "mb-1.5 px-3 text-xs font-medium text-muted-foreground";

const LINK_CLASSES =
  "group flex items-center justify-between rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-(--site-surface)/65 hover:text-foreground aria-[current=page]:bg-(--site-surface) aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:shadow-2xs";

const activeSlugFromPathname = (pathname: string): string => {
  const segments = pathname.split("/").filter(Boolean);
  return segments[0] === "components" ? (segments[1] ?? "") : "";
};

const useSidebarScroll = (activeSlug: string, activeKind: EntryKind) => {
  const navRef = useRef<HTMLElement>(null);
  const initializedRef = useRef(false);
  const prevKindRef = useRef<EntryKind>(activeKind);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !activeSlug) return;
    if (prevKindRef.current !== activeKind) {
      prevKindRef.current = activeKind;
      initializedRef.current = false;
      nav.scrollTop = 0;
    }
    const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
    if (!active) return;

    const navRect = nav.getBoundingClientRect();
    const itemRect = active.getBoundingClientRect();
    const isAbove = itemRect.top < navRect.top + 12;
    const isBelow = itemRect.bottom > navRect.bottom - 12;

    if (!initializedRef.current) {
      initializedRef.current = true;
      if (isAbove || isBelow) {
        const offset = itemRect.top - navRect.top + nav.scrollTop;
        nav.scrollTop = Math.max(0, offset - nav.clientHeight / 2 + active.offsetHeight / 2);
      }
      return;
    }

    if (isAbove) {
      nav.scrollTop += itemRect.top - navRect.top - 24;
    } else if (isBelow) {
      nav.scrollTop += itemRect.bottom - navRect.bottom + 24;
    }
  }, [activeSlug, activeKind]);

  return navRef;
};

const CategoryGroup = ({ group, activeSlug }: { group: SidebarGroup; activeSlug: string }) => (
  <div>
    <p className={GROUP_TITLE_CLASSES}>{group.label}</p>
    <ul className="flex flex-col gap-0.5">
      {group.items.map(({ slug, name }) => {
        const current = slug === activeSlug;
        return (
          <li key={slug}>
            <IntentLink
              href={`/components/${slug}`}
              aria-current={current ? "page" : undefined}
              className={LINK_CLASSES}
            >
              <span className="truncate">{name}</span>
              {current && (
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
              )}
            </IntentLink>
          </li>
        );
      })}
    </ul>
  </div>
);

const resolveKind = (
  groupsByKind: Record<EntryKind, SidebarGroup[]>,
  activeSlug: string,
): EntryKind => {
  for (const kind of SECTION_ORDER) {
    if (groupsByKind[kind].some((group) => group.items.some((item) => item.slug === activeSlug))) {
      return kind;
    }
  }
  return "component";
};

export const ComponentSidebar = ({
  groupsByKind,
}: {
  groupsByKind: Record<EntryKind, SidebarGroup[]>;
}) => {
  const activeSlug = activeSlugFromPathname(usePathname());
  const activeKind = useMemo(
    () => resolveKind(groupsByKind, activeSlug),
    [groupsByKind, activeSlug],
  );
  const groups = groupsByKind[activeKind];
  const navRef = useSidebarScroll(activeSlug, activeKind);

  return (
    <nav
      ref={navRef}
      aria-label="组件导航"
      className="sticky top-20 flex max-h-[calc(100dvh-5.5rem)] flex-col gap-6 overflow-y-auto overscroll-contain pr-1 pb-10 [scrollbar-width:thin]"
    >
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-(--site-tile) p-1">
        {SECTION_ORDER.map((kind) => {
          const meta = SECTION_META[kind];
          const active = kind === activeKind;
          return (
            <Link
              key={kind}
              href={meta.href}
              className={`rounded-xl px-2 py-1.5 text-center text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active
                  ? "bg-(--site-surface) text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {meta.label}
            </Link>
          );
        })}
      </div>
      {groups.map((group) => (
        <CategoryGroup key={group.id} group={group} activeSlug={activeSlug} />
      ))}
    </nav>
  );
};
