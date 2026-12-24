import { cn } from "@matt-ui/utils";
import { MoreHorizontal } from "lucide-react";
import {
  clampGpuRatio,
  PLATFORM_GPU_HIGH_RATIO,
  platformUserInitials,
} from "./platform-sidebar.a-model.js";
import { PlatformNavGlyph } from "./platform-sidebar.b-icons.js";
import type {
  PlatformFooterLink,
  PlatformGpuUsage,
  PlatformSidebarLabels,
  PlatformSidebarSurface,
  PlatformUser,
} from "./platform-sidebar.types.js";
import {
  platformGpuCardClass,
  platformRowBtnClass,
  platformToolBtnClass,
} from "./platform-sidebar.variants.js";

const GPU_RING_CIRCUMFERENCE = 2 * Math.PI * 6;

function GpuProgressRing({ ratio, high }: { ratio: number; high: boolean }) {
  const offset = GPU_RING_CIRCUMFERENCE * (1 - ratio);
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 -rotate-90"
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.12" strokeWidth="2.2" />
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke={high ? "var(--ui-palette-pink)" : "var(--ui-palette-blue)"}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={GPU_RING_CIRCUMFERENCE}
        strokeDashoffset={offset}
      />
    </svg>
  );
}

function GpuCardInner({
  usage,
  ratio,
  pct,
  high,
  collapsed,
}: {
  usage: PlatformGpuUsage;
  ratio: number;
  pct: number;
  high: boolean;
  collapsed: boolean;
}) {
  if (collapsed) return <GpuProgressRing ratio={ratio} high={high} />;
  return (
    <>
      <GpuProgressRing ratio={ratio} high={high} />
      <span className="min-w-0 flex-1 truncate">
        <span className="font-medium text-foreground">{usage.label}</span>
        {usage.detail ? <span className="ml-1.5 text-muted-foreground">{usage.detail}</span> : null}
      </span>
      <span
        className={cn(
          "shrink-0 text-xs font-medium tabular-nums",
          high ? "text-palette-pink" : "text-muted-foreground",
        )}
      >
        {pct}%
      </span>
    </>
  );
}

export function PlatformGpuCard({
  usage,
  surface,
  collapsed,
}: {
  usage: PlatformGpuUsage;
  surface: PlatformSidebarSurface;
  collapsed: boolean;
}) {
  const ratio = clampGpuRatio(usage.value);
  const pct = Math.round(ratio * 100);
  const high = ratio >= PLATFORM_GPU_HIGH_RATIO;
  const labelText = `${usage.label}，${pct}%`;
  const inner = (
    <GpuCardInner usage={usage} ratio={ratio} pct={pct} high={high} collapsed={collapsed} />
  );

  if (usage.onClick) {
    return (
      <button
        type="button"
        data-gpu-card=""
        data-high={high ? "true" : undefined}
        aria-label={labelText}
        title={labelText}
        onClick={usage.onClick}
        className={platformGpuCardClass(surface, collapsed, true)}
      >
        {inner}
      </button>
    );
  }

  return (
    <div
      data-gpu-card=""
      data-high={high ? "true" : undefined}
      title={labelText}
      className={platformGpuCardClass(surface, collapsed, false)}
    >
      {inner}
    </div>
  );
}

export function PlatformFooterLinks({
  links,
  currentId,
  collapsed,
  onSelectLink,
}: {
  links: readonly PlatformFooterLink[];
  currentId: string | undefined;
  collapsed: boolean;
  onSelectLink: (link: PlatformFooterLink) => void;
}) {
  if (links.length === 0) return null;
  return (
    <div className="flex flex-col gap-[1px]">
      {links.map((link) => {
        const active = currentId === link.id;
        return (
          <button
            key={link.id}
            type="button"
            aria-current={active ? "page" : undefined}
            title={link.label}
            onClick={() => onSelectLink(link)}
            className={platformRowBtnClass(active, collapsed)}
          >
            <span
              className={cn(
                "inline-flex size-4 shrink-0 items-center justify-center",
                active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
              )}
            >
              <PlatformNavGlyph icon={link.icon} />
            </span>
            {!collapsed ? <span className="min-w-0 flex-1 truncate">{link.label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

function PlatformAvatar({ user }: { user: PlatformUser }) {
  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className="size-8 shrink-0 rounded-full object-cover ring-1 ring-border"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-foreground ring-1 ring-border"
    >
      {platformUserInitials(user.name)}
    </span>
  );
}

export function PlatformUserRow({
  user,
  collapsed,
  labels,
}: {
  user: PlatformUser;
  collapsed: boolean;
  labels: PlatformSidebarLabels;
}) {
  if (collapsed) {
    return (
      <div title={user.name} className="mx-auto flex items-center justify-center pt-1">
        <PlatformAvatar user={user} />
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2.5 border-t border-border/70 px-1 pt-2.5">
      <PlatformAvatar user={user} />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
          {user.name}
        </p>
        {user.detail ? (
          <p className="m-0 truncate text-xs leading-4 text-muted-foreground">{user.detail}</p>
        ) : null}
      </div>
      {user.onMenu ? (
        <button
          type="button"
          aria-label={labels.accountMenuLabel}
          title={labels.accountMenuLabel}
          onClick={user.onMenu}
          className={platformToolBtnClass("md")}
        >
          <MoreHorizontal size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
