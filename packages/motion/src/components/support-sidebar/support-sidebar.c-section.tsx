import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { SupportItemList } from "./support-sidebar.c-groups.js";
import type { SupportGroup, SupportItem, SupportSidebarLabels } from "./support-sidebar.types.js";

export interface SupportGroupSectionProps {
  asideId: string;
  group: SupportGroup;
  open: boolean;
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  openTreeIds: ReadonlySet<string>;
  labels: SupportSidebarLabels;
  onToggleGroup: (id: string) => void;
  onSelect: (item: SupportItem, kind: "nav" | "group" | "child") => void;
  onToggleTree: (id: string) => void;
}

export function SupportGroupSection(p: SupportGroupSectionProps) {
  if (p.group.items.length === 0) return null;
  const panelId = `sps-grp-${p.asideId}-${p.group.id}`;
  return (
    <section aria-label={`${p.group.label} ${p.asideId}`} className="flex flex-col gap-0.5">
      {!p.collapsed ? (
        <button
          type="button"
          aria-expanded={p.open}
          aria-controls={panelId}
          onClick={() => p.onToggleGroup(p.group.id)}
          className="flex h-7 w-full cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-2 text-left text-xs leading-4 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <span>{p.group.label}</span>
          <ChevronDown
            size={12}
            strokeWidth={1.7}
            aria-hidden="true"
            className={cn(
              "transition-transform duration-200 motion-reduce:transition-none",
              !p.open && "-rotate-90",
            )}
          />
        </button>
      ) : null}
      {p.collapsed || p.open ? (
        <motion.div
          id={panelId}
          initial={p.reducedMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
        >
          <SupportItemList
            asideId={p.asideId}
            items={p.group.items}
            kind="group"
            currentId={p.currentId}
            collapsed={p.collapsed}
            reducedMotion={p.reducedMotion}
            openTreeIds={p.openTreeIds}
            labels={p.labels}
            onSelect={p.onSelect}
            onToggleTree={p.onToggleTree}
          />
        </motion.div>
      ) : null}
    </section>
  );
}
