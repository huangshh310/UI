import { cn } from "@matt-ui/utils";
import { ChevronUp, Folder, Plus } from "lucide-react";
import { motion } from "motion/react";
import { ResearchNavGlyph } from "./research-sidebar.b-icons.js";
import type {
  ResearchNavItem,
  ResearchNotebookGroup,
  ResearchSidebarLabels,
} from "./research-sidebar.types.js";
import { rsbRowBtnClass } from "./research-sidebar.variants.js";

function ResearchActivePill({ layoutKey, show }: { layoutKey: string; show: boolean }) {
  if (!show) return null;
  return (
    <motion.span
      aria-hidden="true"
      layoutId={layoutKey}
      transition={{ type: "spring", stiffness: 440, damping: 34 }}
      className="pointer-events-none absolute inset-0 rounded-md bg-accent"
    />
  );
}

function NavTrailingMeta({ item }: { item: ResearchNavItem }) {
  if (item.badge !== undefined) {
    return (
      <span className="relative z-10 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-foreground/[0.06] px-1.5 text-xs font-medium text-muted-foreground tabular-nums">
        {item.badge}
      </span>
    );
  }
  if (item.shortcut) {
    return (
      <span className="relative z-10 shrink-0 text-[11px] font-medium text-muted-foreground tabular-nums">
        {item.shortcut}
      </span>
    );
  }
  if (item.meta !== undefined) {
    return (
      <span className="relative z-10 shrink-0 text-xs text-muted-foreground tabular-nums">
        {item.meta}
      </span>
    );
  }
  return null;
}

interface PrimaryNavRowProps {
  navId: string;
  item: ResearchNavItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}

function PrimaryNavRow(p: PrimaryNavRowProps) {
  const hasAction = !p.collapsed && Boolean(p.item.action);
  const useMotionBg = p.active && !p.collapsed && !p.reducedMotion;
  return (
    <div className="relative flex items-center">
      <button
        type="button"
        aria-current={p.active ? "page" : undefined}
        title={p.item.label}
        onClick={p.onSelect}
        className={cn(
          rsbRowBtnClass(p.active, p.collapsed, false, useMotionBg),
          hasAction && "pr-8",
        )}
      >
        <ResearchActivePill layoutKey={`rsb-active-${p.navId}`} show={useMotionBg} />
        <span
          className={cn(
            "relative z-10 inline-flex size-4 shrink-0 items-center justify-center",
            p.active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
          )}
        >
          <ResearchNavGlyph
            icon={p.item.icon}
            agent={p.item.agent}
            busy={p.item.busy}
            reducedMotion={p.reducedMotion}
          />
        </span>
        {!p.collapsed ? (
          <>
            <span className="relative z-10 min-w-0 flex-1 truncate">{p.item.label}</span>
            <NavTrailingMeta item={p.item} />
          </>
        ) : null}
      </button>
      {hasAction && p.item.action ? (
        <button
          type="button"
          aria-label={p.item.action.label}
          title={p.item.action.label}
          onClick={p.item.action.onClick}
          className="absolute right-1 z-20 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export interface ResearchPrimaryNavProps {
  navId: string;
  items: readonly ResearchNavItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: ResearchSidebarLabels;
  onSelectNav: (item: ResearchNavItem) => void;
}

export function ResearchPrimaryNav(p: ResearchPrimaryNavProps) {
  if (p.items.length === 0) return null;
  return (
    <nav aria-label={`${p.labels.primaryNavLabel} ${p.navId}`} className="flex flex-col gap-[1px]">
      {p.items.map((item) => (
        <PrimaryNavRow
          key={item.id}
          navId={p.navId}
          item={item}
          active={p.currentId === item.id}
          collapsed={p.collapsed}
          reducedMotion={p.reducedMotion}
          onSelect={() => p.onSelectNav(item)}
        />
      ))}
    </nav>
  );
}

interface NotebookTreeRowProps {
  sectionId: string;
  item: ResearchNavItem;
  active: boolean;
  isLast: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}

function NotebookTreeRow(p: NotebookTreeRowProps) {
  const useMotionBg = p.active && !p.reducedMotion;
  return (
    <div className="relative pl-5">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-0 left-2.5 w-px bg-border",
          p.isLast ? "h-3.5" : "bottom-0",
        )}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-2.5 size-2 rounded-bl-[6px] border-b border-l border-border"
      />
      <button
        type="button"
        aria-current={p.active ? "page" : undefined}
        title={p.item.label}
        onClick={p.onSelect}
        className={rsbRowBtnClass(p.active, false, true, useMotionBg)}
      >
        <ResearchActivePill layoutKey={`rsb-active-${p.sectionId}`} show={useMotionBg} />
        <span
          className={cn(
            "relative z-10 inline-flex size-4 shrink-0 items-center justify-center",
            p.active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
          )}
        >
          <ResearchNavGlyph
            icon={p.item.icon}
            agent={p.item.agent}
            busy={p.item.busy}
            reducedMotion={p.reducedMotion}
          />
        </span>
        <span className="relative z-10 min-w-0 flex-1 truncate">{p.item.label}</span>
        <NavTrailingMeta item={p.item} />
      </button>
    </div>
  );
}

export interface ResearchNotebookSectionProps {
  sectionId: string;
  notebook?: ResearchNotebookGroup;
  items: readonly ResearchNavItem[];
  currentId: string | undefined;
  open: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: ResearchSidebarLabels;
  onToggleOpen: () => void;
  onSelectItem: (item: ResearchNavItem) => void;
}

function NotebookFolderToggle({
  notebook,
  treeId,
  open,
  collapsed,
  onToggleOpen,
}: {
  notebook: ResearchNotebookGroup;
  treeId: string;
  open: boolean;
  collapsed: boolean;
  onToggleOpen: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={treeId}
      title={notebook.title}
      onClick={onToggleOpen}
      className={cn(
        "flex cursor-pointer items-center rounded-md border-0 transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        collapsed
          ? "mx-auto size-8 justify-center bg-foreground/[0.04] p-0 hover:bg-foreground/[0.07]"
          : "h-8 w-full gap-2 bg-foreground/[0.04] px-2 text-left hover:bg-foreground/[0.07]",
      )}
    >
      <span className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground">
        {notebook.icon ?? <Folder size={15} strokeWidth={1.6} aria-hidden="true" />}
      </span>
      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate font-medium text-foreground">
            {notebook.title}
          </span>
          <ChevronUp
            size={13}
            strokeWidth={1.7}
            aria-hidden="true"
            className={cn(
              "shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
              !open && "rotate-180",
            )}
          />
        </>
      ) : null}
    </button>
  );
}

export function ResearchNotebookSection(p: ResearchNotebookSectionProps) {
  if (!p.notebook) return null;
  const treeId = `rsb-tree-${p.sectionId}`;
  const regionName = p.notebook.label ?? p.labels.notebookRegionLabel;

  return (
    <section
      aria-label={`${regionName} ${p.sectionId}`}
      className="flex flex-col gap-1 border-t border-border/70 pt-3.5"
    >
      {!p.collapsed && p.notebook.label ? (
        <span className="px-2 text-xs leading-4 font-medium text-muted-foreground">
          {p.notebook.label}
        </span>
      ) : null}
      <NotebookFolderToggle
        notebook={p.notebook}
        treeId={treeId}
        open={p.open}
        collapsed={p.collapsed}
        onToggleOpen={p.onToggleOpen}
      />
      {!p.collapsed && p.open ? (
        <motion.div
          id={treeId}
          data-rsb-tree=""
          initial={p.reducedMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
          className="flex flex-col gap-[1px] pt-0.5"
        >
          {p.items.map((item, idx) => (
            <NotebookTreeRow
              key={item.id}
              sectionId={p.sectionId}
              item={item}
              active={p.currentId === item.id}
              isLast={idx === p.items.length - 1}
              reducedMotion={p.reducedMotion}
              onSelect={() => p.onSelectItem(item)}
            />
          ))}
        </motion.div>
      ) : null}
    </section>
  );
}
