"use client";

import { ChevronRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@matt-ui/utils";
import { groupShellMenuItems } from "./app-shell-inset.a-model.js";
export { AppShellGettingStartedCard } from "./app-shell-inset.c-guide.js";
import type {
  AppShellAnnouncement,
  AppShellLabels,
  AppShellMenuItem,
} from "./app-shell-inset.types.js";
import {
  appShellDangerMenuItemClass,
  appShellMenuItemClass,
  appShellMenuSurfaceClass,
  appShellSectionCardClass,
} from "./app-shell-inset.variants.js";

interface AppShellPopoverMenuProps {
  open: boolean;
  label: string;
  items: readonly AppShellMenuItem[];
  header?: { title: string; subtitle?: string; monogram?: string };
  positionClass: string;
  onClose: () => void;
  onSelect?: (id: string) => void;
}

const MenuGroupRows = ({
  group,
  onPick,
}: {
  group: readonly AppShellMenuItem[];
  onPick: (id: string) => void;
}) => (
  <>
    {group.map((item) => (
      <button
        key={item.id}
        type="button"
        role="menuitem"
        onClick={() => onPick(item.id)}
        className={item.danger ? appShellDangerMenuItemClass : appShellMenuItemClass}
      >
        <span className="truncate">{item.label}</span>
        {item.hasSubmenu ? (
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          item.shortcut && (
            <span className="font-mono text-[11px] text-muted-foreground">{item.shortcut}</span>
          )
        )}
      </button>
    ))}
  </>
);

const PopoverMenuHeader = ({
  header,
}: {
  header: { title: string; subtitle?: string; monogram?: string };
}) => (
  <div className="mb-1 flex items-center gap-2.5 border-b border-border px-2.5 py-2">
    {header.monogram && (
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-info/12 text-[10px] font-semibold text-info">
        {header.monogram}
      </span>
    )}
    <div className="min-w-0">
      <p className="m-0 truncate text-xs font-semibold text-foreground">{header.title}</p>
      {header.subtitle && (
        <p className="m-0 truncate text-[11px] text-muted-foreground">{header.subtitle}</p>
      )}
    </div>
  </div>
);

const useMenuOutsideClose = (
  ref: React.RefObject<HTMLDivElement | null>,
  open: boolean,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [ref, open, onClose]);
};

export const AppShellPopoverMenu = ({
  open,
  label,
  items,
  header,
  positionClass,
  onClose,
  onSelect,
}: AppShellPopoverMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useMenuOutsideClose(ref, open, onClose);
  if (!open || items.length === 0) return null;

  const groups = groupShellMenuItems(items);
  const handlePick = (id: string) => {
    onSelect?.(id);
    onClose();
  };

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      data-slot="app-shell-popover-menu"
      className={cn(appShellMenuSurfaceClass, "absolute", positionClass)}
    >
      {header && <PopoverMenuHeader header={header} />}
      {groups.map((group, index) => (
        <div
          key={group[0]?.id ?? index}
          className={index > 0 ? "mt-1 border-t border-border pt-1" : undefined}
        >
          <MenuGroupRows group={group} onPick={handlePick} />
        </div>
      ))}
    </div>
  );
};

interface AppShellAnnouncementsProps {
  announcements: readonly AppShellAnnouncement[];
  labels: AppShellLabels;
  onDismiss: (id: string) => void;
  onAction?: (id: string) => void;
}

const AnnouncementBehindCard = ({ item }: { item: AppShellAnnouncement }) => (
  <div
    aria-hidden="true"
    className="mx-2 -mb-3 flex items-center justify-between gap-2 rounded-t-xl bg-card px-3 pt-2 pb-4 text-[11px] font-medium text-info shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]"
  >
    <span className="truncate">{item.eyebrow ?? item.title}</span>
    <X className="size-3 shrink-0 text-muted-foreground/70" />
  </div>
);

export const AppShellAnnouncements = ({
  announcements,
  labels,
  onDismiss,
  onAction,
}: AppShellAnnouncementsProps) => {
  const active = announcements[0];
  if (!active) return null;
  const behind = announcements[1];

  return (
    <div data-slot="app-shell-announcements" className="relative pt-1">
      {behind && <AnnouncementBehindCard item={behind} />}
      <div
        className={cn(appShellSectionCardClass, "relative z-10 transition-shadow hover:shadow-sm")}
      >
        <div className="flex items-start justify-between gap-2 px-3 py-2.5">
          <div className="min-w-0">
            {active.eyebrow && (
              <p className="m-0 text-[11px] font-medium text-info">{active.eyebrow}</p>
            )}
            <p className="m-0 mt-0.5 text-[13px] font-medium text-foreground">{active.title}</p>
          </div>
          <button
            type="button"
            aria-label={labels.dismissAnnouncement}
            onClick={() => onDismiss(active.id)}
            className="box-border inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        {active.actionLabel && onAction && (
          <button
            type="button"
            onClick={() => onAction(active.id)}
            className="box-border flex w-full cursor-pointer appearance-none items-center justify-between border-0 border-t border-border bg-transparent px-3 py-2 text-left text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/55 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            <span>{active.actionLabel}</span>
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};
