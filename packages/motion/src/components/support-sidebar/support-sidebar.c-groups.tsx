import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { buildSupportItemAriaLabel } from "./support-sidebar.a-model.js";
import { SupportRowLeading } from "./support-sidebar.b-icons.js";
import type { SupportItem, SupportSidebarLabels } from "./support-sidebar.types.js";
import { spsRowBtnClass } from "./support-sidebar.variants.js";

function SupportActivePill({ show, layoutKey }: { show: boolean; layoutKey: string }) {
  if (!show) return null;
  return (
    <motion.span
      aria-hidden="true"
      layoutId={layoutKey}
      transition={{ type: "spring", stiffness: 440, damping: 34 }}
      className="pointer-events-none absolute inset-0 rounded-lg bg-accent"
    />
  );
}

function SupportRowTwistBtn({
  open,
  ariaLabel,
  onClick,
}: {
  open: boolean;
  ariaLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={ariaLabel}
      onClick={onClick}
      className="absolute right-1 z-20 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      <ChevronDown
        size={12}
        strokeWidth={1.7}
        aria-hidden="true"
        className={cn(
          "transition-transform duration-200 motion-reduce:transition-none",
          !open && "-rotate-90",
        )}
      />
    </button>
  );
}

function SupportRowTrailing({ item }: { item: SupportItem }) {
  if (item.badge !== undefined) {
    return (
      <span className="relative z-10 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-info-soft px-1.5 text-xs leading-none font-medium text-info tabular-nums">
        {item.badge}
      </span>
    );
  }
  if (item.dot) {
    return (
      <span
        aria-hidden="true"
        data-unread-dot=""
        className="relative z-10 mr-1 size-[7px] shrink-0 rounded-full bg-destructive"
      />
    );
  }
  if (item.meta !== undefined) {
    return (
      <span className="relative z-10 shrink-0 pr-1 text-xs leading-4 text-muted-foreground tabular-nums">
        {item.meta}
      </span>
    );
  }
  return null;
}

interface SupportItemRowProps {
  asideId: string;
  item: SupportItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  treeOpen?: boolean;
  hasChildren: boolean;
  labels: SupportSidebarLabels;
  onSelect: () => void;
  onToggleTree?: () => void;
}

function SupportRowContent({
  item,
  active,
  collapsed,
  reducedMotion,
}: {
  item: SupportItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
}) {
  return (
    <>
      <span className="relative z-10 inline-flex shrink-0 items-center">
        <SupportRowLeading item={item} active={active} reducedMotion={reducedMotion} />
      </span>
      {!collapsed ? (
        <>
          <span className="relative z-10 min-w-0 flex-1 truncate">{item.label}</span>
          <SupportRowTrailing item={item} />
        </>
      ) : null}
    </>
  );
}

function SupportItemRow(p: SupportItemRowProps) {
  const paddedTile = Boolean(p.item.tile || p.item.person);
  const twistHandler = !p.collapsed && p.hasChildren ? p.onToggleTree : undefined;
  const useMotionBg = p.active && !p.collapsed && !p.reducedMotion;
  return (
    <div className="relative flex items-center">
      <button
        type="button"
        aria-current={p.active ? "page" : undefined}
        aria-label={buildSupportItemAriaLabel(p.item, p.labels)}
        title={p.item.label}
        onClick={p.onSelect}
        className={cn(
          spsRowBtnClass(p.active, p.collapsed, paddedTile, useMotionBg),
          twistHandler && "pr-8",
        )}
      >
        <SupportActivePill show={useMotionBg} layoutKey={`sps-active-${p.asideId}`} />
        <SupportRowContent
          item={p.item}
          active={p.active}
          collapsed={p.collapsed}
          reducedMotion={p.reducedMotion}
        />
      </button>
      {twistHandler ? (
        <SupportRowTwistBtn
          open={Boolean(p.treeOpen)}
          ariaLabel={p.labels.toggleChildrenLabel(p.item.label, Boolean(p.treeOpen))}
          onClick={twistHandler}
        />
      ) : null}
    </div>
  );
}

function SupportTreeBranch({
  asideId,
  child,
  active,
  isLast,
  reducedMotion,
  labels,
  onSelect,
}: {
  asideId: string;
  child: SupportItem;
  active: boolean;
  isLast: boolean;
  reducedMotion: boolean;
  labels: SupportSidebarLabels;
  onSelect: () => void;
}) {
  return (
    <div className="relative pl-7">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-0 left-3.5 w-px bg-border",
          isLast ? "h-4" : "bottom-0",
        )}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-3.5 size-2 rounded-bl-[6px] border-b border-l border-border"
      />
      <SupportItemRow
        asideId={asideId}
        item={child}
        active={active}
        collapsed={false}
        reducedMotion={reducedMotion}
        hasChildren={false}
        labels={labels}
        onSelect={onSelect}
      />
    </div>
  );
}

function SupportTreeChildren({
  asideId,
  childrenItems,
  currentId,
  reducedMotion,
  labels,
  onSelectChild,
}: {
  asideId: string;
  childrenItems: readonly SupportItem[];
  currentId: string | undefined;
  reducedMotion: boolean;
  labels: SupportSidebarLabels;
  onSelectChild: (child: SupportItem) => void;
}) {
  return (
    <motion.div
      data-sps-tree=""
      initial={reducedMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
      className="flex flex-col gap-[1px]"
    >
      {childrenItems.map((child, idx) => (
        <SupportTreeBranch
          key={child.id}
          asideId={asideId}
          child={child}
          active={currentId === child.id}
          isLast={idx === childrenItems.length - 1}
          reducedMotion={reducedMotion}
          labels={labels}
          onSelect={() => onSelectChild(child)}
        />
      ))}
    </motion.div>
  );
}

export interface SupportItemListProps {
  asideId: string;
  items: readonly SupportItem[];
  kind: "nav" | "group";
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  openTreeIds: ReadonlySet<string>;
  labels: SupportSidebarLabels;
  onSelect: (item: SupportItem, kind: "nav" | "group" | "child") => void;
  onToggleTree: (id: string) => void;
}

export function SupportItemList(p: SupportItemListProps) {
  return (
    <div className="flex flex-col gap-[1px]">
      {p.items.map((item) => {
        const kids = item.children ?? [];
        const hasKids = kids.length > 0;
        const treeOpen = p.openTreeIds.has(item.id);
        return (
          <div key={item.id} className="flex flex-col">
            <SupportItemRow
              asideId={p.asideId}
              item={item}
              active={p.currentId === item.id}
              collapsed={p.collapsed}
              reducedMotion={p.reducedMotion}
              treeOpen={treeOpen}
              hasChildren={hasKids}
              labels={p.labels}
              onSelect={() => p.onSelect(item, p.kind)}
              onToggleTree={hasKids ? () => p.onToggleTree(item.id) : undefined}
            />
            {!p.collapsed && hasKids && treeOpen ? (
              <SupportTreeChildren
                asideId={p.asideId}
                childrenItems={kids}
                currentId={p.currentId}
                reducedMotion={p.reducedMotion}
                labels={p.labels}
                onSelectChild={(child) => p.onSelect(child, "child")}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
