import { cn } from "@matt-ui/utils";
import { ChevronsLeft, Search, Settings } from "lucide-react";
import { motion } from "motion/react";
import { computeSlaSegments, supportInitials } from "./support-sidebar.a-model.js";
import { SupportWorkspaceLogo } from "./support-sidebar.b-icons.js";
import type {
  SupportSidebarLabels,
  SupportSlaSummary,
  SupportUser,
  SupportWorkspace,
} from "./support-sidebar.types.js";
import { spsIconBtnClass, spsSlaCardClass, spsUserCardClass } from "./support-sidebar.variants.js";

export interface SupportHeaderProps {
  workspace: SupportWorkspace;
  onSearch?: () => void;
  collapsed: boolean;
  labels: SupportSidebarLabels;
  onToggleCollapse: () => void;
}

export function SupportHeader(p: SupportHeaderProps) {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between gap-1">
      {!p.collapsed ? (
        <div className="flex min-w-0 flex-1 items-center gap-2 pl-0.5">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-primary text-primary-foreground">
            <SupportWorkspaceLogo logo={p.workspace.logo} />
          </span>
          <span className="truncate text-[15px] leading-5 font-medium tracking-[-0.01em] text-foreground">
            {p.workspace.name}
          </span>
        </div>
      ) : null}
      <div
        className={cn("flex shrink-0 items-center gap-1", p.collapsed && "w-full justify-center")}
      >
        {!p.collapsed && p.onSearch ? (
          <button
            type="button"
            aria-label={p.labels.searchLabel}
            title={p.labels.searchLabel}
            onClick={p.onSearch}
            className={spsIconBtnClass(false)}
          >
            <Search size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          aria-expanded={!p.collapsed}
          aria-label={p.collapsed ? p.labels.expandLabel : p.labels.collapseLabel}
          title={p.collapsed ? p.labels.expandLabel : p.labels.collapseLabel}
          onClick={p.onToggleCollapse}
          className={cn(spsIconBtnClass(true), p.collapsed && "size-8")}
        >
          <ChevronsLeft
            size={14}
            strokeWidth={1.7}
            aria-hidden="true"
            className={cn(
              "transition-transform duration-200 motion-reduce:transition-none",
              p.collapsed && "-scale-x-100",
            )}
          />
        </button>
      </div>
    </div>
  );
}

function SlaProgressTrack({
  seg,
  reducedMotion,
}: {
  seg: ReturnType<typeof computeSlaSegments>;
  reducedMotion: boolean;
}) {
  const anim = reducedMotion ? false : { scaleX: 0 };
  const tr = { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <div
      aria-hidden="true"
      data-sla-bar=""
      className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-foreground/[0.06]"
    >
      {seg.onTime > 0 ? (
        <motion.span
          initial={anim}
          animate={{ scaleX: 1 }}
          transition={tr}
          style={{ width: `${seg.onTimePct.toFixed(2)}%`, transformOrigin: "left" }}
          className="h-full rounded-full bg-palette-blue"
        />
      ) : null}
      {seg.atRisk > 0 ? (
        <motion.span
          initial={anim}
          animate={{ scaleX: 1 }}
          transition={{ ...tr, delay: 0.08 }}
          style={{ width: `${seg.atRiskPct.toFixed(2)}%`, transformOrigin: "left" }}
          className="h-full rounded-full bg-palette-pink/45"
        />
      ) : null}
      {seg.breached > 0 ? (
        <motion.span
          initial={anim}
          animate={{ scaleX: 1 }}
          transition={{ ...tr, delay: 0.14 }}
          style={{ width: `${seg.breachedPct.toFixed(2)}%`, transformOrigin: "left" }}
          className="h-full rounded-full bg-palette-pink"
        />
      ) : null}
    </div>
  );
}

function SlaLegend({
  atRisk,
  breached,
  labels,
}: {
  atRisk: number;
  breached: number;
  labels: SupportSidebarLabels;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs leading-4 text-muted-foreground tabular-nums">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-palette-pink/55" />
        <span>
          {atRisk.toLocaleString("zh-CN")} {labels.atRiskUnit}
        </span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-palette-pink" />
        <span>
          {breached.toLocaleString("zh-CN")} {labels.breachedUnit}
        </span>
      </span>
    </div>
  );
}

export function SupportSlaCard({
  sla,
  reducedMotion,
  labels,
}: {
  sla: SupportSlaSummary;
  reducedMotion: boolean;
  labels: SupportSidebarLabels;
}) {
  const seg = computeSlaSegments(sla);
  const inner = (
    <>
      <div className="flex items-baseline justify-between gap-2 text-[13px] leading-5">
        <span className="truncate font-medium text-foreground">{sla.label}</span>
        {sla.value ? (
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{sla.value}</span>
        ) : null}
      </div>
      <SlaProgressTrack seg={seg} reducedMotion={reducedMotion} />
      <SlaLegend atRisk={seg.atRisk} breached={seg.breached} labels={labels} />
    </>
  );

  if (sla.onClick) {
    return (
      <button
        type="button"
        data-sla-card=""
        onClick={sla.onClick}
        className={spsSlaCardClass(true)}
      >
        {inner}
      </button>
    );
  }
  return (
    <div data-sla-card="" className={spsSlaCardClass(false)}>
      {inner}
    </div>
  );
}

function SupportAvatar({ user }: { user: SupportUser }) {
  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className="size-8 shrink-0 rounded-lg object-cover ring-1 ring-border"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-medium text-foreground ring-1 ring-border"
    >
      {supportInitials(user.name)}
    </span>
  );
}

export function SupportUserCard({
  user,
  collapsed,
  labels,
}: {
  user: SupportUser;
  collapsed: boolean;
  labels: SupportSidebarLabels;
}) {
  if (collapsed) {
    return (
      <div title={user.name} className={spsUserCardClass(true)}>
        <SupportAvatar user={user} />
      </div>
    );
  }
  return (
    <div className={spsUserCardClass(false)}>
      <SupportAvatar user={user} />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
          {user.name}
        </p>
        {user.detail ? (
          <p className="m-0 truncate text-xs leading-4 text-muted-foreground">{user.detail}</p>
        ) : null}
      </div>
      {user.onSettings ? (
        <button
          type="button"
          aria-label={labels.settingsLabel}
          title={labels.settingsLabel}
          onClick={user.onSettings}
          className={spsIconBtnClass(false)}
        >
          <Settings size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
