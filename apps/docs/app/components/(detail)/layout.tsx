import type { ReactNode } from "react";
import { ComponentSidebar, type SidebarGroup } from "@/detail/component-sidebar";
import { DetailMobileNav } from "@/detail/detail-mobile-nav";
import {
  BLOCK_CATEGORIES,
  BLOCK_ITEMS,
  blockCategoryId,
  CATEGORIES,
  CORE_COMPONENTS,
  TEMPLATE_ITEMS,
} from "@/registry/registry";
import type { EntryKind } from "@/registry/registry.types";
import { TEMPLATE_DOMAIN_GROUPS, templateGroupOf } from "@/registry/screen-groups";

const GROUPS_BY_KIND: Record<EntryKind, SidebarGroup[]> = {
  component: CATEGORIES.map((category) => ({
    id: category.id,
    label: category.label,
    items: CORE_COMPONENTS.filter((component) => component.category === category.id).map(
      ({ slug, name }) => ({ slug, name }),
    ),
  })).filter((group) => group.items.length > 0),
  block: BLOCK_CATEGORIES.map((category) => ({
    id: category.id,
    label: category.label,
    items: BLOCK_ITEMS.filter((item) => blockCategoryId(item) === category.id).map(
      ({ slug, name }) => ({ slug, name }),
    ),
  })).filter((group) => group.items.length > 0),
  template: TEMPLATE_DOMAIN_GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    items: TEMPLATE_ITEMS.filter((item) => templateGroupOf(item.slug) === group.id).map(
      ({ slug, name }) => ({ slug, name }),
    ),
  })).filter((group) => group.items.length > 0),
};

const ComponentDetailLayout = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto max-w-[1400px] px-5 pt-8 pb-24 md:px-9">
    <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
      <aside className="hidden lg:block">
        <ComponentSidebar groupsByKind={GROUPS_BY_KIND} />
      </aside>
      <div className="min-w-0">
        <DetailMobileNav groupsByKind={GROUPS_BY_KIND} />
        {children}
      </div>
    </div>
  </div>
);

export default ComponentDetailLayout;
