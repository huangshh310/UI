"use client";

/**
 * 组件详情页框架选择器：悬停预取目标框架页并在点击时即时乐观高亮，消除框架页签切换等待感。
 */
import Link from "next/link";
import { useState } from "react";
import {
  FRAMEWORKS,
  kernelSupportLevel,
  supportedFrameworks,
  type FrameworkId,
} from "@/registry/framework-support";
import { IntentLink } from "@/site/intent-link";

const itemClass =
  "inline-flex h-7 items-center rounded-lg px-2.5 text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

const activeClass = "bg-primary text-primary-foreground shadow-xs";
const inactiveClass = "text-muted-foreground hover:bg-(--site-surface) hover:text-foreground";

const StatusBadge = ({ children }: { children: string }) => (
  <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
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
        prefetch={false}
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
  onSelect,
}: {
  slug: string;
  id: FrameworkId;
  label: string;
  active: boolean;
  onSelect: (id: FrameworkId) => void;
}) => (
  <IntentLink
    href={id === "react" ? `/components/${slug}` : `/components/${slug}/${id}`}
    onClick={() => onSelect(id)}
    aria-current={active ? "page" : undefined}
    className={`${itemClass} ${active ? activeClass : inactiveClass}`}
  >
    {label}
  </IntentLink>
);

const FrameworkNav = ({ slug, current }: { slug: string; current: FrameworkId }) => {
  const routeKey = `${slug}:${current}`;
  const [pending, setPending] = useState<{ fromKey: string; id: FrameworkId } | null>(null);
  const supported = supportedFrameworks(slug);
  const activeId = pending && pending.fromKey === routeKey ? pending.id : current;

  return (
    <nav aria-label="框架选择" className="flex flex-wrap items-center gap-1">
      {FRAMEWORKS.map(({ id, label }) =>
        supported.includes(id) ? (
          <FrameworkLink
            key={id}
            slug={slug}
            id={id}
            label={label}
            active={activeId === id}
            onSelect={(next) => setPending({ fromKey: routeKey, id: next })}
          />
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
