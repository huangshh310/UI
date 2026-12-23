"use client";

import { Sheet } from "@matt-ui/ui/sheet";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { SECTION_META } from "@/registry/helpers";
import type { EntryKind } from "@/registry/registry.types";
import {
  activeSlugFromPathname,
  resolveSidebarSelection,
  type SidebarGroup,
  SidebarNavContent,
} from "./component-sidebar";
import { MobileNavTrigger } from "./sidebar-primitives";

export const DetailMobileNav = ({
  groupsByKind,
}: {
  groupsByKind: Record<EntryKind, SidebarGroup[]>;
}) => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const routeSlug = activeSlugFromPathname(pathname);
  const selection = useMemo(
    () => resolveSidebarSelection(groupsByKind, routeSlug),
    [groupsByKind, routeSlug],
  );
  const sectionMeta = SECTION_META[selection.kind];
  const totalCount = useMemo(
    () => groupsByKind[selection.kind].reduce((sum, group) => sum + group.items.length, 0),
    [groupsByKind, selection.kind],
  );

  return (
    <div className="mb-5 lg:hidden">
      <MobileNavTrigger
        eyebrow={`${sectionMeta.label} / ${selection.groupLabel}`}
        title={selection.itemName}
        ariaLabel={`打开${sectionMeta.label}导航`}
        open={open}
        onOpen={() => setOpen(true)}
      />
      <Sheet
        open={open}
        onOpenChange={setOpen}
        side="left"
        size="sm"
        title={`${sectionMeta.label}导航`}
        badge={`${totalCount} ${sectionMeta.itemUnit}`}
        labels={{ close: "关闭导航" }}
      >
        <nav aria-label="移动详情导航" className="flex flex-col gap-3 pb-4">
          <SidebarNavContent groupsByKind={groupsByKind} onNavigate={() => setOpen(false)} />
        </nav>
      </Sheet>
    </div>
  );
};
