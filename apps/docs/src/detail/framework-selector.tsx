/**
 * 组件详情页框架选择器：只启用真实支持的框架，并区分支持成熟度。
 * React-only 组件不展示误导性的禁用框架列；过渡内核则明确说明尚未达到完整 parity。
 */
import Link from "next/link";
import {
  FRAMEWORKS,
  kernelSupportLevel,
  supportedFrameworks,
  type FrameworkId,
} from "@/registry/framework-support";

const itemClass =
  "inline-flex h-8 items-center rounded-full px-3 text-xs font-medium transition-colors";

const activeClass = "bg-foreground text-background shadow-xs";
const inactiveClass = "text-muted-foreground hover:bg-(--site-surface) hover:text-foreground";

const StatusBadge = ({ children }: { children: string }) => (
  <span className="inline-flex items-center rounded-full bg-(--site-surface) px-2.5 py-1 font-mono text-[10px] font-medium text-muted-foreground shadow-2xs">
    {children}
  </span>
);

const SupportNote = ({ children }: { children: string }) => (
  <p data-testid="framework-support-note" className="m-0 text-xs text-muted-foreground">
    {children}
  </p>
);

const ReactOnlySelector = ({ slug }: { slug: string }) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
    <nav aria-label="框架选择" className="flex items-center gap-1">
      <Link
        href={`/components/${slug}`}
        aria-current="page"
        className={`${itemClass} ${activeClass}`}
      >
        React
      </Link>
    </nav>
    <StatusBadge>仅 React</StatusBadge>
    <SupportNote>
      Vue / Svelte / Solid / Angular / Web 共享内核尚未实现；当前展示 canonical React 用法与源码。
    </SupportNote>
  </div>
);

const FrameworkLink = ({
  slug,
  id,
  label,
  active,
}: {
  slug: string;
  id: FrameworkId;
  label: string;
  active: boolean;
}) => (
  <Link
    href={id === "react" ? `/components/${slug}` : `/components/${slug}?framework=${id}`}
    aria-current={active ? "page" : undefined}
    className={`${itemClass} ${active ? activeClass : inactiveClass}`}
  >
    {label}
  </Link>
);

const FrameworkNav = ({ slug, current }: { slug: string; current: FrameworkId }) => {
  const supported = supportedFrameworks(slug);
  return (
    <nav aria-label="框架选择" className="flex flex-wrap items-center gap-1">
      {FRAMEWORKS.map(({ id, label }) =>
        supported.includes(id) ? (
          <FrameworkLink key={id} slug={slug} id={id} label={label} active={current === id} />
        ) : null,
      )}
    </nav>
  );
};

export const FrameworkSelector = ({ slug, current }: { slug: string; current: FrameworkId }) => {
  const level = kernelSupportLevel(slug);
  if (level === "react-only") return <ReactOnlySelector slug={slug} />;
  if (level === "full-parity") return <FrameworkNav slug={slug} current={current} />;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <FrameworkNav slug={slug} current={current} />
      <StatusBadge>内核过渡</StatusBadge>
      <SupportNote>
        共享内核可真实运行，但完整 SSR、视觉 parity
        与逐框架验收仍在迁移中；当前页面展示的是真实过渡实现。
      </SupportNote>
    </div>
  );
};
