"use client";

/**
 * 区块目录主体：聚合核心组合区块与扩展交互目录，采用工作台式全宽卡片，
 * 支持按分类筛选、关键字实时检索、视口切换与预览/代码一键切换。
 */
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { useMemo, useRef, useState, useTransition } from "react";
import { BLOCK_CATEGORIES, blockCategoryId } from "@/registry/helpers";
import type { BlockCategoryId, WorkbenchEntry } from "@/registry/registry.types";
import {
  type BlockCategoryCount,
  BlockCategoryStrip,
  type BlockFilter,
} from "./block-category-strip";
import { BlocksHeroDemoRenderer } from "./blocks-demo-renderer";
import { useDirectoryFilter } from "./use-directory-filter";
import { WorkbenchCard } from "./workbench-card";

const ALL_MODE_PREVIEW_LIMIT = 3;

const categoryLabel = (id: BlockCategoryId): string =>
  BLOCK_CATEGORIES.find((category) => category.id === id)?.label ?? "区块";

const BlockSearchBar = ({
  shownCount,
  total,
  query,
  onQueryChange,
}: {
  shownCount: number;
  total: number;
  query: string;
  onQueryChange: (value: string) => void;
}) => (
  <div className="flex flex-col gap-3 pb-6 sm:flex-row sm:items-center sm:justify-between">
    <p className="m-0 font-mono text-[11px] font-medium text-muted-foreground">
      {shownCount} / {total} 个区块
    </p>
    <label className="flex h-9 w-full items-center gap-2 rounded-[10px] bg-(--site-surface) px-3 text-[13px] shadow-xs transition-shadow focus-within:ring-2 focus-within:ring-ring sm:w-72">
      <MagnifyingGlassIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        aria-label="搜索区块"
        placeholder="搜索区块…"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
      />
    </label>
  </div>
);

interface BlockSectionProps {
  id: BlockCategoryId;
  items: WorkbenchEntry[];
  collapsed: boolean;
  eagerFirst: boolean;
  onExpandCategory: (id: BlockCategoryId) => void;
}

const BlockSection = ({
  id,
  items,
  collapsed,
  eagerFirst,
  onExpandCategory,
}: BlockSectionProps) => {
  const limit = collapsed && id !== "featured" ? ALL_MODE_PREVIEW_LIMIT : items.length;
  const visible = items.slice(0, limit);

  return (
    <section id={id} aria-labelledby={`block-${id}-title`} className="scroll-mt-24">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2 id={`block-${id}-title`} className="text-lg font-semibold tracking-tight">
            {categoryLabel(id)}
          </h2>
          <span className="font-mono text-[11px] text-muted-foreground">{items.length}</span>
        </div>
        {items.length > visible.length && (
          <button
            type="button"
            onClick={() => onExpandCategory(id)}
            className="cursor-pointer rounded-full bg-(--site-surface) px-3 py-1 text-xs font-medium text-foreground shadow-2xs transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            查看全部 {items.length} 个
          </button>
        )}
      </div>
      <div className="flex flex-col gap-6">
        {visible.map((item, index) => (
          <WorkbenchCard
            key={item.slug}
            entry={item}
            demo={item.hero ? <BlocksHeroDemoRenderer file={item.hero.file} /> : null}
            categoryLabel={categoryLabel(id)}
            index={index}
            eager={eagerFirst && index < 3}
          />
        ))}
      </div>
    </section>
  );
};

const BlockSearchResults = ({ items }: { items: WorkbenchEntry[] }) => (
  <div className="flex flex-col gap-6">
    {items.map((item, index) => (
      <WorkbenchCard
        key={item.slug}
        entry={item}
        demo={item.hero ? <BlocksHeroDemoRenderer file={item.hero.file} /> : null}
        categoryLabel={categoryLabel(blockCategoryId(item))}
        index={index}
        eager={index < 3}
      />
    ))}
  </div>
);

const groupBlocks = (items: WorkbenchEntry[]): [BlockCategoryId, WorkbenchEntry[]][] =>
  BLOCK_CATEGORIES.map(
    (category) =>
      [category.id, items.filter((item) => blockCategoryId(item) === category.id)] as [
        BlockCategoryId,
        WorkbenchEntry[],
      ],
  ).filter(([, list]) => list.length > 0);

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/** 关键字与分类两级筛选：输入关键字时忽略分类，返回分类计数、筛选结果与分组 */
const useBlockFilter = (entries: WorkbenchEntry[]) => {
  const { query, setQuery, searching, matches } = useDirectoryFilter(entries);
  const [activeTab, setActiveTab] = useState<BlockFilter>("all");
  const [activeCategory, setRenderedCategory] = useState<BlockFilter>("all");
  const [, startTransition] = useTransition();
  const setActiveCategory = (next: BlockFilter) => {
    setActiveTab(next);
    startTransition(() => setRenderedCategory(next));
  };
  const counts = useMemo<BlockCategoryCount[]>(
    () =>
      BLOCK_CATEGORIES.map((category) => ({
        id: category.id,
        label: category.label,
        count: entries.filter((item) => blockCategoryId(item) === category.id).length,
      })).filter((category) => category.count > 0),
    [entries],
  );
  const filtered = useMemo(
    () =>
      searching || activeCategory === "all"
        ? matches
        : matches.filter((item) => blockCategoryId(item) === activeCategory),
    [matches, searching, activeCategory],
  );
  const groups = useMemo(() => groupBlocks(filtered), [filtered]);
  return {
    query,
    setQuery,
    searching,
    activeTab,
    activeCategory,
    setActiveCategory,
    counts,
    filtered,
    groups,
  };
};

export const BlocksDirectory = ({ entries }: { entries: WorkbenchEntry[] }) => {
  const filter = useBlockFilter(entries);
  const topRef = useRef<HTMLDivElement>(null);

  const expandCategory = (id: BlockCategoryId) => {
    filter.setActiveCategory(id);
    topRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  };

  return (
    <div ref={topRef} className="scroll-mt-24">
      <BlockSearchBar
        shownCount={filter.filtered.length}
        total={entries.length}
        query={filter.query}
        onQueryChange={filter.setQuery}
      />
      {!filter.searching && (
        <BlockCategoryStrip
          total={entries.length}
          counts={filter.counts}
          active={filter.activeTab}
          onSelect={filter.setActiveCategory}
        />
      )}
      {filter.filtered.length === 0 ? (
        <div className="rounded-3xl bg-(--site-surface) py-20 text-center shadow-xs">
          <p className="text-sm text-muted-foreground">没有匹配的区块</p>
        </div>
      ) : filter.searching ? (
        <BlockSearchResults items={filter.filtered} />
      ) : (
        <div className="flex flex-col gap-12">
          {filter.groups.map(([id, items], groupIndex) => (
            <BlockSection
              key={id}
              id={id}
              items={items}
              collapsed={filter.activeCategory === "all"}
              eagerFirst={groupIndex === 0}
              onExpandCategory={expandCategory}
            />
          ))}
        </div>
      )}
    </div>
  );
};
