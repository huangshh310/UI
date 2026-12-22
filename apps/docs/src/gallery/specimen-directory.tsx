"use client";

/**
 * 组件目录主体：component-first 的分类章节式产品目录。
 * 默认按分类分组并提供右侧索引；输入搜索后切换为扁平结果网格。
 */
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { CATEGORIES } from "@/registry/helpers";
import type { EntrySummary } from "@/registry/registry.types";
import { CategoryJumpNav } from "./category-jump-nav";
import { ComponentsHeroDemoRenderer } from "./components-demo-renderer";
import { SpecimenCard } from "./specimen-card";
import { useDirectoryFilter } from "./use-directory-filter";

const WIDE_SLUGS = new Set([
  "data-table",
  "advanced-data-table",
  "event-calendar",
  "gantt-chart",
  "kanban",
]);

const GRID_CLASS = "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3";

const SearchBox = ({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
}) => (
  <label className="flex h-9 w-full items-center gap-2 rounded-[10px] bg-(--site-surface) px-3 text-[13px] shadow-xs transition-shadow focus-within:ring-2 focus-within:ring-ring sm:w-72">
    <MagnifyingGlassIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      aria-label="搜索组件"
      placeholder="搜索组件…"
      value={query}
      onChange={(event) => onQueryChange(event.target.value)}
      className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
    />
  </label>
);

const CategoryIndex = ({ groups }: { groups: [string, EntrySummary[]][] }) => (
  <aside className="hidden xl:block">
    <nav aria-label="分类索引" className="sticky top-24 flex flex-col gap-1 text-sm">
      <p className="m-0 mb-2 font-mono text-[11px] font-medium text-muted-foreground">本页分类</p>
      {groups.map(([id, items]) => (
        <a
          key={id}
          href={`#${id}`}
          className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-(--site-surface) hover:text-foreground"
        >
          <span>{CATEGORIES.find((category) => category.id === id)?.label}</span>
          <span className="font-mono text-[10px]">{items.length}</span>
        </a>
      ))}
    </nav>
  </aside>
);

/**
 * 目录网格：一张卡对应一个组件，取第一个示例作为代表性实时演示，
 * 卡片与首页精选共用同一极简实现，点击卡片进入组件详情主页。
 */
const ComponentGrid = ({
  entries,
  eagerFirst = false,
}: {
  entries: EntrySummary[];
  eagerFirst?: boolean;
}) => (
  <div className={GRID_CLASS}>
    {entries.map((entry, index) =>
      entry.hero ? (
        <SpecimenCard
          key={entry.slug}
          entry={{ ...entry, hero: entry.hero }}
          demo={<ComponentsHeroDemoRenderer file={entry.hero.file} />}
          index={index}
          href={`/components/${entry.slug}`}
          wide={entry.slug.endsWith("-block") || WIDE_SLUGS.has(entry.slug)}
          eager={eagerFirst && index < 6}
        />
      ) : null,
    )}
  </div>
);

const CategorySections = ({ groups }: { groups: [string, EntrySummary[]][] }) => (
  <div className="flex flex-col gap-12">
    {groups.map(([id, items], groupIndex) => (
      <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">
            {CATEGORIES.find((category) => category.id === id)?.label}
          </h2>
          <span className="font-mono text-[11px] text-muted-foreground">{items.length}</span>
        </div>
        <ComponentGrid entries={items} eagerFirst={groupIndex === 0} />
      </section>
    ))}
  </div>
);

export const SpecimenDirectory = ({ entries }: { entries: EntrySummary[] }) => {
  const { query, setQuery, searching, matches } = useDirectoryFilter(entries);
  const groups = CATEGORIES.map(
    (category) =>
      [category.id, matches.filter((entry) => entry.category === category.id)] as [
        string,
        EntrySummary[],
      ],
  ).filter(([, items]) => items.length > 0);

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_11rem]">
      <div className="min-w-0">
        <div className="flex flex-col gap-3 pb-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0 font-mono text-[11px] font-medium text-muted-foreground">
            {matches.length} / {entries.length} 个组件
          </p>
          <SearchBox query={query} onQueryChange={setQuery} />
        </div>

        {!searching && <CategoryJumpNav groups={groups} />}

        {matches.length === 0 ? (
          <div className="rounded-3xl bg-(--site-surface) py-20 text-center shadow-xs">
            <p className="text-sm text-muted-foreground">没有匹配的组件</p>
          </div>
        ) : searching ? (
          <ComponentGrid entries={matches} eagerFirst />
        ) : (
          <CategorySections groups={groups} />
        )}
      </div>
      {!searching && <CategoryIndex groups={groups} />}
    </div>
  );
};
