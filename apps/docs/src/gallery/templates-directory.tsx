"use client";

/**
 * 页面模板目录主体：整页级应用骨架与屏幕模板，采用全宽沉浸工作台卡片，
 * 支持按业务领域筛选、关键词搜索、桌面/平板/移动视口切换、预览/代码切换与 CLI 一键安装。
 */
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { useMemo, useState, useTransition } from "react";
import type { WorkbenchEntry } from "@/registry/registry.types";
import { TEMPLATE_GROUPS, templateGroupOf, type TemplateGroupId } from "@/registry/screen-groups";
import { TemplatesHeroDemoRenderer } from "./templates-demo-renderer";
import { useDirectoryFilter } from "./use-directory-filter";
import { WorkbenchCard } from "./workbench-card";

const TemplateSearchBar = ({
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
  <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
    <p className="m-0 font-mono text-[11px] font-medium text-muted-foreground">
      {shownCount} / {total} 套页面模板
    </p>
    <label className="flex h-9 w-full items-center gap-2 rounded-[10px] bg-(--site-surface) px-3 text-[13px] shadow-xs transition-shadow focus-within:ring-2 focus-within:ring-ring sm:w-72">
      <MagnifyingGlassIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        aria-label="搜索模板"
        placeholder="搜索模板…"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
      />
    </label>
  </div>
);

const TemplateGroupTabs = ({
  active,
  counts,
  onChange,
}: {
  active: TemplateGroupId;
  counts: ReadonlyMap<TemplateGroupId, number>;
  onChange: (group: TemplateGroupId) => void;
}) => (
  <fieldset
    aria-label="模板领域筛选"
    className="m-0 mb-6 flex flex-wrap items-center gap-1.5 border-0 p-0"
  >
    {TEMPLATE_GROUPS.map(({ id, label }) => {
      const count = counts.get(id) ?? 0;
      if (id !== "all" && count === 0) return null;
      const selected = active === id;
      return (
        <button
          key={id}
          type="button"
          aria-pressed={selected}
          onClick={() => onChange(id)}
          className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            selected
              ? "bg-primary text-primary-foreground shadow-xs"
              : "bg-(--site-surface) text-muted-foreground shadow-xs hover:bg-accent hover:text-foreground"
          }`}
        >
          <span>{label}</span>
          <span className="font-mono text-[10px]">{count}</span>
        </button>
      );
    })}
  </fieldset>
);

const useTemplateFilter = (entries: WorkbenchEntry[]) => {
  const [activeTab, setActiveTab] = useState<TemplateGroupId>("all");
  const [renderedGroup, setRenderedGroup] = useState<TemplateGroupId>("all");
  const [, startTransition] = useTransition();
  const { query, setQuery, matches } = useDirectoryFilter(entries);

  const selectGroup = (next: TemplateGroupId) => {
    setActiveTab(next);
    startTransition(() => setRenderedGroup(next));
  };

  const counts = useMemo(() => {
    const map = new Map<TemplateGroupId, number>([["all", entries.length]]);
    for (const entry of entries) {
      const g = templateGroupOf(entry.slug);
      map.set(g, (map.get(g) ?? 0) + 1);
    }
    return map;
  }, [entries]);

  const visible = useMemo(
    () =>
      renderedGroup === "all"
        ? matches
        : matches.filter((item) => templateGroupOf(item.slug) === renderedGroup),
    [renderedGroup, matches],
  );

  return { activeTab, selectGroup, query, setQuery, counts, visible };
};

export const TemplatesDirectory = ({ entries }: { entries: WorkbenchEntry[] }) => {
  const { activeTab, selectGroup, query, setQuery, counts, visible } = useTemplateFilter(entries);

  return (
    <div>
      <TemplateSearchBar
        shownCount={visible.length}
        total={entries.length}
        query={query}
        onQueryChange={setQuery}
      />
      <TemplateGroupTabs active={activeTab} counts={counts} onChange={selectGroup} />
      {visible.length === 0 ? (
        <div className="rounded-3xl bg-(--site-surface) py-20 text-center shadow-xs">
          <p className="text-sm text-muted-foreground">没有匹配的模板</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {visible.map((item, index) => (
            <WorkbenchCard
              key={item.slug}
              entry={item}
              demo={item.hero ? <TemplatesHeroDemoRenderer file={item.hero.file} /> : null}
              categoryLabel="整页模板"
              index={index}
              eager={index < 2}
              variant="template"
            />
          ))}
        </div>
      )}
    </div>
  );
};
