"use client";

/**
 * 组件目录主体：component-first 的分类章节式产品目录。
 * 默认按分类分组并提供右侧索引；输入搜索后切换为扁平结果网格。
 */
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { CATEGORIES, CORE_COMPONENTS } from "@/registry/registry";
import type { ComponentDoc } from "@/registry/registry.types";
import { CategoryJumpNav } from "./category-jump-nav";
import { SpecimenCard } from "./specimen-card";
import { useDirectoryFilter } from "./use-directory-filter";

const WIDE_SLUGS = new Set([
  "data-table",
  "advanced-data-table",
  "event-calendar",
  "gantt-chart",
  "kanban",
]);

const isWideCard = (component: ComponentDoc): boolean =>
  component.slug.endsWith("-block") || WIDE_SLUGS.has(component.slug);

const GRID_CLASS = "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3";

const SearchBox = ({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
}) => (
  <label className="flex h-10 w-full items-center gap-2.5 rounded-full bg-(--site-surface) px-4 text-sm shadow-2xs transition-shadow focus-within:ring-2 focus-within:ring-ring sm:w-80">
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

const CategoryIndex = ({ groups }: { groups: [string, ComponentDoc[]][] }) => (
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
  components,
  recentSlugs,
  eagerFirst = false,
}: {
  components: ComponentDoc[];
  recentSlugs: string[];
  eagerFirst?: boolean;
}) => (
  <div className={GRID_CLASS}>
    {components.flatMap((component, index) => {
      const specimen = component.specimens[0];
      if (!specimen) return [];
      return [
        <SpecimenCard
          key={component.slug}
          entry={{ specimen, component }}
          index={index}
          isNew={recentSlugs.includes(component.slug)}
          href={`/components/${component.slug}`}
          wide={isWideCard(component)}
          eager={eagerFirst && index < 6}
        />,
      ];
    })}
  </div>
);

const CategorySections = ({
  groups,
  recentSlugs,
}: {
  groups: [string, ComponentDoc[]][];
  recentSlugs: string[];
}) => (
  <div className="flex flex-col gap-12">
    {groups.map(([id, items], groupIndex) => (
      <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">
            {CATEGORIES.find((category) => category.id === id)?.label}
          </h2>
          <span className="font-mono text-[11px] text-muted-foreground">{items.length}</span>
        </div>
        <ComponentGrid components={items} recentSlugs={recentSlugs} eagerFirst={groupIndex === 0} />
      </section>
    ))}
  </div>
);

export const SpecimenDirectory = ({ recentSlugs }: { recentSlugs: string[] }) => {
  const { query, setQuery, components } = useDirectoryFilter();
  const searching = query.trim().length > 0;
  const groups = CATEGORIES.map(
    (category) =>
      [category.id, components.filter((component) => component.category === category.id)] as [
        string,
        ComponentDoc[],
      ],
  ).filter(([, items]) => items.length > 0);

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_11rem]">
      <div className="min-w-0">
        <div className="flex flex-col gap-3 pb-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0 font-mono text-[11px] font-medium text-muted-foreground">
            {components.length} / {CORE_COMPONENTS.length} 个组件
          </p>
          <SearchBox query={query} onQueryChange={setQuery} />
        </div>

        {!searching && <CategoryJumpNav groups={groups} />}

        {components.length === 0 ? (
          <div className="rounded-3xl bg-(--site-surface) py-20 text-center shadow-xs">
            <p className="text-sm text-muted-foreground">没有匹配的组件</p>
          </div>
        ) : searching ? (
          <ComponentGrid components={components} recentSlugs={recentSlugs} eagerFirst />
        ) : (
          <CategorySections groups={groups} recentSlugs={recentSlugs} />
        )}
      </div>
      {!searching && <CategoryIndex groups={groups} />}
    </div>
  );
};
