"use client";

import { useMemo } from "react";
import { BLOCK_CATEGORIES, blockCategoryId } from "@/registry/helpers";
import type { WorkbenchEntry } from "@/registry/registry.types";
import { BlocksHeroDemoRenderer } from "./blocks-demo-renderer";
import { WorkbenchDirectory } from "./workbench-directory";
import type { WorkbenchNavGroup } from "./workbench-nav";

export const BlocksDirectory = ({ entries }: { entries: WorkbenchEntry[] }) => {
  const groups = useMemo<WorkbenchNavGroup[]>(
    () =>
      BLOCK_CATEGORIES.map((category) => ({
        id: category.id,
        label: category.label,
        items: entries.filter((item) => blockCategoryId(item) === category.id),
      })).filter((group) => group.items.length > 0),
    [entries],
  );

  return (
    <WorkbenchDirectory
      kind="block"
      title="区块目录"
      description="按分类点选左侧条目即可单屏查看交互预览、响应式视口、深浅主题与用法源码。"
      basePath="/blocks"
      navLabel="区块导航"
      drawerTitle="区块导航"
      searchLabel="搜索区块"
      searchPlaceholder="搜索区块…"
      emptyText="没有匹配的区块"
      itemUnit="个区块"
      groups={groups}
      renderDemo={(entry) =>
        entry.hero ? <BlocksHeroDemoRenderer file={entry.hero.file} /> : null
      }
    />
  );
};
