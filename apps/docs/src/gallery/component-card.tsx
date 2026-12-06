/**
 * 组件目录卡片：一张卡对应一个组件，常显名称、说明与真实框架支持状态。
 */
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { CSSProperties } from "react";
import { CopyButton } from "@/detail/copy-button";
import { cliCommand } from "@/registry/registry";
import { frameworkSupportLabel } from "@/registry/framework-support";
import type { ComponentDoc } from "@/registry/registry.types";
import { NewBadge } from "./new-badge";
import { ViewportDemo } from "./viewport-demo";

interface ComponentCardProps {
  component: ComponentDoc;
  index: number;
  isNew: boolean;
  wide?: boolean;
  eager?: boolean;
}

export const ComponentCard = ({
  component,
  index,
  isNew,
  wide = false,
  eager = false,
}: ComponentCardProps) => {
  const Demo = component.specimens[0]?.Demo;

  return (
    <article
      data-testid="specimen-card"
      style={{ "--i": Math.min(index, 5) } as CSSProperties}
      className={`rise group relative flex min-w-0 flex-col overflow-hidden rounded-3xl bg-(--site-tile) transition-colors duration-(--ui-duration-normal) ${
        wide ? "md:col-span-2 xl:col-span-3" : ""
      }`}
    >
      <div className="absolute top-3.5 right-3.5 z-20 rounded-xl bg-(--site-surface)/92 opacity-0 shadow-sm backdrop-blur-md transition-opacity duration-(--ui-duration-fast) group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
        <CopyButton text={cliCommand(component)} label={`复制 ${component.name} 的安装命令`} />
      </div>

      <div
        style={wide ? undefined : ({ "--ux-fit-max-h": "260px" } as CSSProperties)}
        className="flex min-h-56 flex-1 items-center justify-center px-5 pt-6 pb-4"
      >
        <div className="relative z-10 flex w-full max-w-full min-w-0 justify-center">
          {Demo ? <ViewportDemo Demo={Demo} eager={eager} /> : null}
        </div>
      </div>

      <footer className="mt-auto flex min-w-0 flex-col gap-1.5 px-4 pb-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="truncate text-[15px] font-semibold tracking-tight text-foreground">
            <Link
              href={`/components/${component.slug}`}
              className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:outline-ring"
            >
              {component.name}
            </Link>
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            {isNew && <NewBadge />}
            {frameworkSupportLabel(component.slug)}
            <ArrowUpRightIcon weight="bold" aria-hidden="true" className="size-3.5" />
          </span>
        </div>
        <p className="m-0 line-clamp-1 text-xs leading-relaxed text-muted-foreground">
          {component.description}
        </p>
      </footer>
    </article>
  );
};
