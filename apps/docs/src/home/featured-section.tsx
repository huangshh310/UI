/**
 * 首页精选画廊：以 1px 细线索引条衔接首屏与 3×3 实时组件网格，
 * 左侧呈现目录分类入口，右侧呈现跨框架内核快捷入口，底部引导浏览全量组件。
 */
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { FeaturedDemoRenderer } from "@/gallery/featured-demo-renderer";
import { SpecimenCard } from "@/gallery/specimen-card";
import { FRAMEWORKS, hasFullParityKernel } from "@/registry/framework-support";
import {
  BLOCK_ITEMS,
  COMPONENTS,
  CORE_COMPONENTS,
  FEATURED_ENTRIES,
  TEMPLATE_ITEMS,
} from "@/registry/registry";
import { IntentLink } from "@/site/intent-link";

const QUICK_CATEGORIES = [
  { href: "/components#ai", label: "AI 与智能体" },
  { href: "/components#motion", label: "动效" },
  { href: "/components#forms", label: "表单" },
  { href: "/blocks", label: "区块" },
  { href: "/templates", label: "模板" },
] as const;

const frameworkHref = (id: string) =>
  id === "react" ? "/components/reasoning-effort" : `/components/reasoning-effort/${id}`;

const FeaturedToolbar = ({ featuredCount }: { featuredCount: number }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 border-y border-border py-3.5">
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <div className="flex items-baseline gap-2.5">
        <h2
          id="featured-title"
          className="m-0 text-[13px] font-semibold tracking-tight text-foreground"
        >
          精选组件
        </h2>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {String(featuredCount).padStart(2, "0")} / {CORE_COMPONENTS.length}
        </span>
      </div>

      <span aria-hidden="true" className="hidden h-3.5 w-px bg-border sm:block" />

      <nav aria-label="快捷分类" className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
        {QUICK_CATEGORIES.map(({ href, label }) => (
          <IntentLink
            key={href}
            href={href}
            className="text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {label}
          </IntentLink>
        ))}
      </nav>
    </div>

    <nav aria-label="支持框架" className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="font-mono text-[11px] text-muted-foreground">框架</span>
      {FRAMEWORKS.map(({ id, label }) => (
        <IntentLink
          key={id}
          href={frameworkHref(id)}
          className="font-mono text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {label}
        </IntentLink>
      ))}
    </nav>
  </div>
);

const FULL_PARITY_COUNT = COMPONENTS.filter(({ slug }) => hasFullParityKernel(slug)).length;

const CatalogFooter = ({ featuredCount }: { featuredCount: number }) => (
  <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">
      当前展示 {featuredCount} 个实时交互实例，全站共收录 {CORE_COMPONENTS.length} 个核心组件、
      {BLOCK_ITEMS.length} 个区块与 {TEMPLATE_ITEMS.length} 套模板，其中 {FULL_PARITY_COUNT} 个支持
      6 大框架共享内核。
    </p>

    <div className="flex flex-wrap items-center gap-2">
      <IntentLink
        href="/blocks"
        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-(--site-surface) px-3.5 text-xs font-medium text-muted-foreground shadow-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>浏览 {BLOCK_ITEMS.length} 个区块</span>
      </IntentLink>
      <IntentLink
        href="/components"
        className="group inline-flex h-8 items-center gap-1.5 rounded-lg bg-(--site-surface) px-3.5 text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>查看全部 {CORE_COMPONENTS.length} 个核心组件</span>
        <ArrowRightIcon
          weight="bold"
          aria-hidden="true"
          className="size-3.5 transition-transform duration-(--ui-duration-fast) group-hover:translate-x-0.5"
        />
      </IntentLink>
    </div>
  </div>
);

export const FeaturedSection = () => (
  <section
    aria-labelledby="featured-title"
    className="mx-auto max-w-[1400px] px-5 pb-18 md:px-9 md:pb-22"
  >
    <FeaturedToolbar featuredCount={FEATURED_ENTRIES.length} />

    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {FEATURED_ENTRIES.map((entry, index) => (
        <SpecimenCard
          key={entry.slug}
          entry={entry}
          demo={<FeaturedDemoRenderer file={entry.hero.file} />}
          index={index}
          eager
        />
      ))}
    </div>

    <CatalogFooter featuredCount={FEATURED_ENTRIES.length} />
  </section>
);
