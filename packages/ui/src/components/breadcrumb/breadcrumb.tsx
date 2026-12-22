"use client";

/**
 * Breadcrumb：语义化面包屑导航，支持 chevron / slash / pill 三种变体、图标与深层自动折叠展开。
 */
import { cn } from "@matt-ui/utils";
import { ChevronRight, MoreHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEFAULT_BREADCRUMB_LABELS } from "./breadcrumb.model.js";
import type { BreadcrumbItem, BreadcrumbProps, BreadcrumbVariant } from "./breadcrumb.types.js";
import {
  breadcrumbCurrentVariants,
  breadcrumbLinkVariants,
  breadcrumbNavVariants,
} from "./breadcrumb.variants.js";

const CrumbContent = ({ item }: { item: BreadcrumbItem }) => (
  <>
    {item.icon && (
      <span aria-hidden="true" className="inline-flex shrink-0 items-center">
        {item.icon}
      </span>
    )}
    {item.label}
  </>
);

const CrumbNode = ({
  item,
  isLast,
  variant,
}: {
  item: BreadcrumbItem;
  isLast: boolean;
  variant: BreadcrumbVariant;
}) => {
  if (isLast) {
    return (
      <span aria-current="page" className={breadcrumbCurrentVariants({ variant })}>
        <CrumbContent item={item} />
      </span>
    );
  }
  const linkClass = breadcrumbLinkVariants({ variant });
  if (item.href) {
    return (
      <a href={item.href} onClick={item.onClick} className={linkClass}>
        <CrumbContent item={item} />
      </a>
    );
  }
  if (!item.onClick) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-muted-foreground", linkClass)}>
        <CrumbContent item={item} />
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={item.onClick}
      className={cn(
        linkClass,
        "cursor-pointer appearance-none border-0 bg-transparent p-0 font-sans text-inherit",
      )}
    >
      <CrumbContent item={item} />
    </button>
  );
};

const CrumbSeparator = ({
  variant,
  separator,
}: {
  variant: BreadcrumbVariant;
  separator?: ReactNode;
}) => {
  if (separator !== undefined) {
    return (
      <span aria-hidden="true" className="inline-flex items-center text-muted-foreground/70">
        {separator}
      </span>
    );
  }
  if (variant === "slash") {
    return (
      <span
        aria-hidden="true"
        className="px-0.5 font-mono text-xs text-muted-foreground/60 select-none"
      >
        /
      </span>
    );
  }
  return <ChevronRight aria-hidden="true" className="size-3.5 text-muted-foreground/65" />;
};

/** 展开状态支持受控与非受控；由省略号展开时把焦点移到第一个被展开的节点 */
const useExpandedFocus = ({
  expanded: controlled,
  defaultExpanded = false,
  onExpandedChange,
}: Pick<BreadcrumbProps, "expanded" | "defaultExpanded" | "onExpandedChange">) => {
  const [inner, setInner] = useState(defaultExpanded);
  const expanded = controlled ?? inner;
  const listRef = useRef<HTMLOListElement>(null);
  const restoreFocusRef = useRef(false);

  useEffect(() => {
    if (!expanded || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    listRef.current?.children.item(1)?.querySelector<HTMLElement>("a, button")?.focus();
  }, [expanded]);

  const expand = () => {
    restoreFocusRef.current = true;
    if (controlled === undefined) setInner(true);
    onExpandedChange?.(true);
  };
  return { expanded, expand, listRef };
};

const ExpandButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    type="button"
    aria-label={label}
    data-slot="breadcrumb-expand"
    onClick={onClick}
    className="inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <MoreHorizontal aria-hidden="true" className="size-3.5" />
  </button>
);

export const Breadcrumb = (props: BreadcrumbProps) => {
  const { items, variant = "chevron", size = "md", separator, maxItems } = props;
  const { expanded, expand, listRef } = useExpandedFocus(props);
  const text = useMemo(() => ({ ...DEFAULT_BREADCRUMB_LABELS, ...props.labels }), [props.labels]);
  const shouldCollapse =
    !expanded && maxItems !== undefined && maxItems >= 3 && items.length > maxItems;
  const visible = shouldCollapse ? [items[0], null, ...items.slice(-(maxItems - 1))] : items;

  return (
    <nav
      aria-label={props.ariaLabel ?? text.navigation}
      data-slot="breadcrumb"
      data-variant={variant}
      data-size={size}
      className={cn(breadcrumbNavVariants({ variant, size }), props.className)}
      style={props.style}
    >
      <ol
        ref={listRef}
        data-slot="breadcrumb-list"
        className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0"
      >
        {visible.map((item, idx) => {
          const isLast = idx === visible.length - 1;
          return (
            <li
              key={item ? `${item.label}-${idx}` : "ellipsis"}
              data-slot="breadcrumb-item"
              className="inline-flex items-center gap-1.5"
            >
              {item ? (
                <CrumbNode item={item} isLast={isLast} variant={variant} />
              ) : (
                <ExpandButton label={text.expand} onClick={expand} />
              )}
              {!isLast && <CrumbSeparator variant={variant} separator={separator} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
