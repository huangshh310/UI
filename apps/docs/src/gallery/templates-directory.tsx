"use client";

import { useMemo } from "react";
import type { WorkbenchEntry } from "@/registry/registry.types";
import { TEMPLATE_DOMAIN_GROUPS, templateGroupOf } from "@/registry/screen-groups";
import { TemplatesHeroDemoRenderer } from "./templates-demo-renderer";
import { WorkbenchDirectory } from "./workbench-directory";
import type { WorkbenchNavGroup } from "./workbench-nav";

export const TemplatesDirectory = ({ entries }: { entries: WorkbenchEntry[] }) => {
  const groups = useMemo<WorkbenchNavGroup[]>(
    () =>
      TEMPLATE_DOMAIN_GROUPS.map((group) => ({
        id: group.id,
        label: group.label,
        items: entries.filter((item) => templateGroupOf(item.slug) === group.id),
      })).filter((group) => group.items.length > 0),
    [entries],
  );

  return (
    <WorkbenchDirectory
      kind="template"
      title="页面模板"
      description="按业务领域点选左侧模板即可单屏预览整页应用骨架，支持桌面/平板/移动视口与全屏展开。"
      basePath="/templates"
      navLabel="模板导航"
      drawerTitle="模板导航"
      searchLabel="搜索模板"
      searchPlaceholder="搜索模板…"
      emptyText="没有匹配的模板"
      itemUnit="套模板"
      groups={groups}
      renderDemo={(entry) =>
        entry.hero ? <TemplatesHeroDemoRenderer file={entry.hero.file} /> : null
      }
    />
  );
};
