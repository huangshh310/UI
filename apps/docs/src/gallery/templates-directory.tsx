"use client";

/**
 * 页面模板目录主体：整页级应用骨架与工作台模板，采用全宽沉浸工作台卡片，
 * 支持桌面/平板/移动视口切换、预览/代码切换与 CLI 一键安装。
 */
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { useMemo, useState } from "react";
import { TEMPLATE_ITEMS } from "@/registry/registry";
import type { ComponentDoc } from "@/registry/registry.types";
import { WorkbenchCard } from "./workbench-card";

const matchesTemplate = (item: ComponentDoc, query: string) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [item.name, item.description, item.slug].join(" ").toLowerCase().includes(needle);
};

const TemplateSearchBar = ({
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
      {shownCount} / {TEMPLATE_ITEMS.length} 套页面模板
    </p>
    <label className="flex h-10 w-full items-center gap-2.5 rounded-full bg-(--site-surface) px-4 text-sm shadow-2xs transition-shadow focus-within:ring-2 focus-within:ring-ring sm:w-80">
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

const TemplateJumpNav = () => (
  <nav aria-label="模板快速跳转" className="mb-7 flex flex-wrap items-center gap-1.5">
    {TEMPLATE_ITEMS.map(({ slug, name }) => (
      <a
        key={slug}
        href={`#${slug}`}
        className="rounded-full bg-(--site-surface) px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-2xs transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {name}
      </a>
    ))}
  </nav>
);

export const TemplatesDirectory = ({ recentSlugs }: { recentSlugs: string[] }) => {
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const items = useMemo(
    () => TEMPLATE_ITEMS.filter((item) => matchesTemplate(item, query)),
    [query],
  );

  return (
    <div>
      <TemplateSearchBar shownCount={items.length} query={query} onQueryChange={setQuery} />
      {!searching && <TemplateJumpNav />}
      {items.length === 0 ? (
        <div className="rounded-3xl bg-(--site-surface) py-20 text-center shadow-xs">
          <p className="text-sm text-muted-foreground">没有匹配的模板</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {items.map((item, index) => (
            <WorkbenchCard
              key={item.slug}
              component={item}
              categoryLabel="整页模板"
              index={index}
              isNew={recentSlugs.includes(item.slug)}
              eager={index < 2}
              variant="template"
            />
          ))}
        </div>
      )}
    </div>
  );
};
