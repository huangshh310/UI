import { cn } from "@matt-ui/utils";
import { Plus } from "lucide-react";
import { buildPlatformSpaceAriaLabel, resolveSpaceGradient } from "./platform-sidebar.a-model.js";
import { PlatformNavGlyph, PlatformSpaceGlyph } from "./platform-sidebar.b-icons.js";
import type {
  PlatformNavItem,
  PlatformSidebarLabels,
  PlatformSpaceItem,
  PlatformSpacesGroup,
} from "./platform-sidebar.types.js";
import {
  platformBadgeClass,
  platformRowBtnClass,
  platformSpacePipClass,
  platformSpaceSquareClass,
  platformToolBtnClass,
} from "./platform-sidebar.variants.js";

function PlatformNavTrailing({ item }: { item: PlatformNavItem }) {
  if (item.badge !== undefined) {
    return <span className={platformBadgeClass()}>{item.badge}</span>;
  }
  if (item.meta !== undefined) {
    return (
      <span className="shrink-0 pr-1 text-xs leading-4 text-muted-foreground tabular-nums">
        {item.meta}
      </span>
    );
  }
  return null;
}

export interface PlatformPrimaryNavProps {
  navId: string;
  items: readonly PlatformNavItem[];
  currentId: string | undefined;
  collapsed: boolean;
  labels: PlatformSidebarLabels;
  onSelectNav: (item: PlatformNavItem) => void;
}

export function PlatformPrimaryNav(p: PlatformPrimaryNavProps) {
  if (p.items.length === 0) return null;
  return (
    <nav aria-label={`${p.labels.primaryNavLabel} ${p.navId}`} className="flex flex-col gap-[1px]">
      {p.items.map((item) => {
        const active = p.currentId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? "page" : undefined}
            title={item.label}
            onClick={() => p.onSelectNav(item)}
            className={platformRowBtnClass(active, p.collapsed)}
          >
            <span
              className={cn(
                "inline-flex size-4 shrink-0 items-center justify-center",
                active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
              )}
            >
              <PlatformNavGlyph icon={item.icon} agent={item.agent} />
            </span>
            {!p.collapsed ? (
              <>
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <PlatformNavTrailing item={item} />
              </>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

function LiveDeployBadge({ meta, reducedMotion }: { meta?: string; reducedMotion: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums"
    >
      <span className="relative flex size-1.5">
        {!reducedMotion ? (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/65" />
        ) : null}
        <span className="relative inline-flex size-1.5 rounded-full bg-success" />
      </span>
      {meta ? <span>{meta}</span> : null}
    </span>
  );
}

function SpaceDeployStatus({
  space,
  reducedMotion,
  labels,
}: {
  space: PlatformSpaceItem;
  reducedMotion: boolean;
  labels: PlatformSidebarLabels;
}) {
  if (space.status === "live") {
    return <LiveDeployBadge meta={space.meta} reducedMotion={reducedMotion} />;
  }
  if (space.status === "deploying") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"
      >
        <span
          className={cn(
            "inline-block size-2.5 rounded-full border-[1.5px] border-muted-foreground/30 border-t-muted-foreground",
            !reducedMotion && "animate-spin",
          )}
        />
        <span>{space.meta ?? labels.statusDeployingLabel}</span>
      </span>
    );
  }
  if (space.status === "failed") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 items-center gap-1.5 text-xs text-destructive"
      >
        <span className="inline-block size-1.5 rounded-full bg-destructive" />
        <span>{space.meta ?? labels.statusFailedLabel}</span>
      </span>
    );
  }
  if (!space.meta) return null;
  return <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{space.meta}</span>;
}

interface PlatformSpaceRowProps {
  space: PlatformSpaceItem;
  index: number;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: PlatformSidebarLabels;
  onSelect: () => void;
}

function PlatformSpaceRow(p: PlatformSpaceRowProps) {
  const gradient = resolveSpaceGradient(p.space.gradient, p.index);
  return (
    <button
      type="button"
      data-space={p.space.id}
      aria-current={p.active ? "page" : undefined}
      aria-label={buildPlatformSpaceAriaLabel(p.space, p.labels)}
      title={p.space.label}
      onClick={p.onSelect}
      className={platformRowBtnClass(p.active, p.collapsed, true)}
    >
      <span className={platformSpaceSquareClass(gradient)}>
        <PlatformSpaceGlyph icon={p.space.icon} fallbackLabel={p.space.label} />
        {p.collapsed && p.space.status ? (
          <span
            aria-hidden="true"
            data-space-pip={p.space.status}
            className={platformSpacePipClass(p.space.status)}
          />
        ) : null}
      </span>
      {!p.collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate">{p.space.label}</span>
          <SpaceDeployStatus space={p.space} reducedMotion={p.reducedMotion} labels={p.labels} />
        </>
      ) : null}
    </button>
  );
}

export interface PlatformSpacesSectionProps {
  sectionId: string;
  spaces?: PlatformSpacesGroup;
  items: readonly PlatformSpaceItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: PlatformSidebarLabels;
  onSelectSpace: (space: PlatformSpaceItem) => void;
}

export function PlatformSpacesSection(p: PlatformSpacesSectionProps) {
  if (p.items.length === 0) return null;
  const heading = p.spaces?.label ?? p.labels.spacesGroupLabel;

  return (
    <section aria-label={`${heading} ${p.sectionId}`} className="flex flex-col gap-1">
      {!p.collapsed ? (
        <div className="flex h-6 items-center justify-between pr-0.5 pl-2">
          <span className="text-xs leading-4 font-medium text-muted-foreground">{heading}</span>
          {p.spaces?.onAdd ? (
            <button
              type="button"
              aria-label={p.labels.addSpaceLabel}
              onClick={p.spaces.onAdd}
              className={platformToolBtnClass("sm")}
            >
              <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-col gap-[1px]">
        {p.items.map((space, idx) => (
          <PlatformSpaceRow
            key={space.id}
            space={space}
            index={idx}
            active={p.currentId === space.id}
            collapsed={p.collapsed}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
            onSelect={() => p.onSelectSpace(space)}
          />
        ))}
      </div>
    </section>
  );
}
