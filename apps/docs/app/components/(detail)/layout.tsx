/**
 * 组件详情页布局：侧边栏位于动态段 [slug] 之外的路由组布局中，
 * 切换同层级条目时不会卸载，稳定保留侧边栏滚动位置，并按组件 / 区块 / 模板自动切换导航树。
 */
import type { ReactNode } from "react";
import { ComponentSidebar, type SidebarGroup } from "@/detail/component-sidebar";
import {
  BLOCK_CATEGORIES,
  BLOCK_ITEMS,
  blockCategoryId,
  CATEGORIES,
  CORE_COMPONENTS,
  TEMPLATE_ITEMS,
} from "@/registry/registry";
import type { EntryKind } from "@/registry/registry.types";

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
  template: [
    {
      id: "templates",
      label: "页面模板",
      items: TEMPLATE_ITEMS.map(({ slug, name }) => ({ slug, name })),
    },
  ],
};

const ComponentDetailLayout = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto max-w-[1400px] px-5 pt-8 pb-24 md:px-9">
    <div className="grid gap-10 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-14">
      <aside className="hidden lg:block">
        <ComponentSidebar groupsByKind={GROUPS_BY_KIND} />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  </div>
);

export default ComponentDetailLayout;
