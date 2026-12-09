"use client";

/**
 * 区块目录主体：聚合核心组合区块与扩展交互目录，采用工作台式全宽卡片，
 * 支持按分类筛选、关键字实时检索、视口切换与预览/代码一键切换。
 */
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { useMemo, useRef, useState } from "react";
import { BLOCK_CATEGORIES, blockCategoryId } from "@/registry/helpers";
import { BLOCK_ITEMS } from "@/registry/registry";
import type { BlockCategoryId, ComponentDoc } from "@/registry/registry.types";
import {
  type BlockCategoryCount,
  BlockCategoryStrip,
  type BlockFilter,
} from "./block-category-strip";
import { WorkbenchCard } from "./workbench-card";

const ALL_MODE_PREVIEW_LIMIT = 3;

const matchesBlock = (item: ComponentDoc, query: string) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  if ([item.name, item.description, item.slug].join(" ").toLowerCase().includes(needle)) {
    return true;
  }
  return item.specimens.some((specimen) =>
    [specimen.name, specimen.description].join(" ").toLowerCase().includes(needle),
  );
};

const categoryLabel = (id: BlockCategoryId): string =>
  BLOCK_CATEGORIES.find((category) => category.id === id)?.label ?? "区块";

const CATEGORY_COUNTS: BlockCategoryCount[] = BLOCK_CATEGORIES.map((category) => ({
  id: category.id,
  label: category.label,
  count: BLOCK_ITEMS.filter((item) => blockCategoryId(item) === category.id).length,
})).filter((category) => category.count > 0);

const BlockSearchBar = ({
  shownCount,
  query,
  onQueryChange,
}: {
  shownCount: number;
  query: string;
  onQueryChange: (value: string) => void;
}) => (
  <div className="flex flex-col gap-3 pb-6 sm:flex-row sm:items-center sm:justify-between">
    <p className="m-0 font-mono text-[11px] font-medium text-muted-foreground">
      {shownCount} / {BLOCK_ITEMS.length} 个区块
    </p>
    <label className="flex h-10 w-full items-center gap-2.5 rounded-full bg-(--site-surface) px-4 text-sm shadow-2xs transition-shadow focus-within:ring-2 focus-within:ring-ring sm:w-80">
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
  items: ComponentDoc[];
  recentSlugs: string[];
  collapsed: boolean;
  eagerFirst: boolean;
  onExpandCategory: (id: BlockCategoryId) => void;
}

const BlockSection = ({
  id,
  items,
  recentSlugs,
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
            component={item}
            categoryLabel={categoryLabel(id)}
            index={index}
            isNew={recentSlugs.includes(item.slug)}
            eager={eagerFirst && index < 3}
          />
        ))}
      </div>
    </section>
  );
};

const BlockSearchResults = ({
  items,
  recentSlugs,
}: {
  items: ComponentDoc[];
  recentSlugs: string[];
}) => (
  <div className="flex flex-col gap-6">
    {items.map((item, index) => (
      <WorkbenchCard
        key={item.slug}
        component={item}
        categoryLabel={categoryLabel(blockCategoryId(item))}
        index={index}
        isNew={recentSlugs.includes(item.slug)}
        eager={index < 3}
      />
    ))}
  </div>
);

const groupBlocks = (items: ComponentDoc[]): [BlockCategoryId, ComponentDoc[]][] =>
  BLOCK_CATEGORIES.map(
    (category) =>
      [category.id, items.filter((item) => blockCategoryId(item) === category.id)] as [
        BlockCategoryId,
        ComponentDoc[],
      ],
  ).filter(([, list]) => list.length > 0);

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

const filterBlocks = (query: string, activeCategory: BlockFilter): ComponentDoc[] => {
  const byQuery = BLOCK_ITEMS.filter((item) => matchesBlock(item, query));
  return query.trim().length > 0 || activeCategory === "all"
    ? byQuery
    : byQuery.filter((item) => blockCategoryId(item) === activeCategory);
};

export const BlocksDirectory = ({ recentSlugs }: { recentSlugs: string[] }) => {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<BlockFilter>("all");
  const topRef = useRef<HTMLDivElement>(null);
  const searching = query.trim().length > 0;

  const expandCategory = (id: BlockCategoryId) => {
    setActiveCategory(id);
    topRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  };

  const filtered = useMemo(() => filterBlocks(query, activeCategory), [query, activeCategory]);
  const groups = useMemo(() => groupBlocks(filtered), [filtered]);

  return (
    <div ref={topRef} className="scroll-mt-24">
      <BlockSearchBar shownCount={filtered.length} query={query} onQueryChange={setQuery} />
      {!searching && (
        <BlockCategoryStrip
          total={BLOCK_ITEMS.length}
          counts={CATEGORY_COUNTS}
          active={activeCategory}
          onSelect={setActiveCategory}
        />
      )}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-(--site-surface) py-20 text-center shadow-xs">
          <p className="text-sm text-muted-foreground">没有匹配的区块</p>
        </div>
      ) : searching ? (
        <BlockSearchResults items={filtered} recentSlugs={recentSlugs} />
      ) : (
        <div className="flex flex-col gap-12">
          {groups.map(([id, items], groupIndex) => (
            <BlockSection
              key={id}
              id={id}
              items={items}
              recentSlugs={recentSlugs}
              collapsed={activeCategory === "all"}
              eagerFirst={groupIndex === 0}
              onExpandCategory={expandCategory}
            />
          ))}
        </div>
      )}
    </div>
  );
};
